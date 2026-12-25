import { randomUUID } from "node:crypto";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import {
  CallToolRequestSchema,
  type CallToolResult,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { z } from "zod";
import type { MonitorSession, MonitorTool } from "../telegram/telegram-monitor.contracts.js";
import { monitorWorkspace } from "../telegram/telegram-monitor.controller.js";
// biome-ignore lint/style/useImportType: Nest constructor injection requires the provider value.
import { TypeOrmTelegramContextStore } from "../telegram/typeorm-telegram-context.store.js";
import { type AgentMcpSession, openAgentMcpSession } from "./agent-mcp-session.js";
// biome-ignore lint/style/useImportType: Nest constructor injection requires the provider value.
import { BackendAgentToolOperationDispatcher } from "./backend-agent-tool-dispatcher.js";
import { grantLease, lockedLease, type MonitorLease, reserveCall } from "./monitor-mcp.store.js";

const sessionSchema = z.strictObject({
  batchId: z.uuid(),
  messageIndex: z.number().int().min(0).max(19),
  allowReply: z.boolean().optional(),
  tools: z.array(z.string().min(1).max(128)).min(1).max(16).optional(),
});

function catalog(session: AgentMcpSession, lease: MonitorLease): MonitorTool[] {
  return session.tools.flatMap(({ function: { name, description } }) => {
    const mutation = session.mutationToolNames.has(name);
    if (lease.scheduled && mutation) return [];
    if (lease.tools && (!lease.tools.includes(name) || (mutation && !lease.writes?.includes(name))))
      return [];
    if (lease.projects.length && name === "project_create") return [];
    return [{ name, description, mutation }];
  });
}

function scopedResult(
  lease: MonitorLease,
  name: string,
  result: Record<string, unknown> | null,
): Record<string, unknown> | null {
  const { projects } = lease;
  if (!result) return null;
  if (lease.scheduled && name === "member_list") {
    const members = z.array(z.looseObject({ userId: z.string() })).parse(result["members"]);
    return {
      ...result,
      members: members.map(({ userId, displayName }) => ({
        userId,
        displayName,
        isRuleAuthor: userId === lease.userId,
      })),
    };
  }
  if (lease.scheduled && name === "task_list") {
    const tasks = z.array(z.looseObject({ title: z.string() })).parse(result["tasks"]);
    return {
      ...result,
      tasks: tasks.map(({ id, title, number, statusId, assigneeUserId, parentTaskId, dueAt }) => ({
        id,
        title,
        number,
        statusId,
        assigneeUserId,
        parentTaskId,
        dueAt,
      })),
    };
  }
  if (!projects.length) return result;
  if (name === "project_list") {
    const items = z
      .array(z.looseObject({ id: z.string() }))
      .parse(result["projects"])
      .filter((p) => projects.includes(p.id));
    return { ...result, projects: items, count: items.length };
  }
  if (name === "task_lookup") {
    if (result["kind"] === "task_candidates") {
      const items = z.array(z.looseObject({ projectId: z.string() })).parse(result["candidates"]);
      return { ...result, candidates: items.filter((item) => projects.includes(item.projectId)) };
    }
    if (!projects.includes(String(result["projectId"]))) return { kind: "task_not_found" };
  }
  return result;
}

const denied: CallToolResult = {
  isError: true,
  content: [{ type: "text", text: "Action unavailable or outside this rule. Do not retry." }],
};

@Injectable()
export class MonitorMcpService {
  constructor(
    private readonly store: TypeOrmTelegramContextStore,
    private readonly dispatcher: BackendAgentToolOperationDispatcher,
  ) {}

  async session(secret: unknown, body: unknown): Promise<MonitorSession> {
    monitorWorkspace(secret);
    const parsed = sessionSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException("Invalid monitor session request.");
    const input = parsed.data;
    const context = await this.store.monitorTransaction((manager) => lockedLease(manager, input));
    // Integration discovery may need its own connection. Do not hold a lock or
    // a pooled connection while opening the shared agent session.
    const session = await openAgentMcpSession(this.dispatcher, context);
    try {
      return await this.store.monitorTransaction(async (manager) => {
        const lease = await lockedLease(manager, input);
        const available = catalog(session, lease);
        if (!lease.tools && !input.tools)
          return { token: null, allowReply: false, tools: available };
        if (lease.tools && (input.tools || input.allowReply !== undefined))
          throw new BadRequestException("Tool grant already fixed.");
        const selected = lease.tools ?? input.tools ?? [];
        const tools = available.filter((tool) => selected.includes(tool.name));
        if (!tools.length || tools.length !== selected.length)
          throw new BadRequestException("Invalid rule tools.");
        const allowReply = input.allowReply ?? lease.allowReply;
        return { token: await grantLease(manager, lease, tools, allowReply), allowReply, tools };
      });
    } finally {
      await session.close();
    }
  }

  private async call(
    session: AgentMcpSession,
    token: string,
    lease: MonitorLease,
    name: string,
    args: Record<string, unknown>,
  ): Promise<CallToolResult> {
    const tool = catalog(session, lease).find((entry) => entry.name === name);
    if (!tool || "workspaceId" in args || "userId" in args) return denied;
    if (
      lease.projects.length &&
      "projectId" in args &&
      (typeof args["projectId"] !== "string" || !lease.projects.includes(args["projectId"]))
    )
      return denied;
    const call = { callId: randomUUID(), toolName: name, arguments: args };
    const complete = async (status: "pending" | "success" | "error"): Promise<void> =>
      this.store.monitorTransaction(async (manager) => {
        await manager.query(
          "UPDATE telegram_monitor_mcp_calls SET status=$2,completed_at=now() WHERE id=$1",
          [call.callId, status],
        );
      });
    await this.store.monitorTransaction((manager) =>
      reserveCall(manager, token, call, tool.mutation),
    );
    const outcome = await session.call(call).catch(async () => {
      await complete("error");
      return null;
    });
    if (!outcome) return denied;
    await complete(outcome.status);
    if (outcome.status === "error") return denied;
    const result = scopedResult(lease, name, outcome.result);
    return {
      content: [{ type: "text", text: JSON.stringify({ status: outcome.status, result }) }],
    };
  }

  async handle(authorization: unknown, body: unknown): Promise<Response> {
    const token =
      typeof authorization === "string" && authorization.startsWith("Bearer ")
        ? authorization.slice(7)
        : "";
    if (!z.uuid().safeParse(token).success || Array.isArray(body))
      throw new UnauthorizedException();
    const lease = await this.store.monitorTransaction((manager) => lockedLease(manager, token));
    if (!lease.tools) throw new UnauthorizedException();
    const session = await openAgentMcpSession(this.dispatcher, lease);
    try {
      return await serveAgentMcp(session, catalog(session, lease), body, (name, args) =>
        this.call(session, token, lease, name, args),
      );
    } finally {
      await session.close();
    }
  }
}

export async function serveAgentMcp(
  session: AgentMcpSession,
  tools: readonly { name: string }[],
  body: unknown,
  call: (name: string, args: Record<string, unknown>) => Promise<CallToolResult>,
): Promise<Response> {
  const server = new Server(
    { name: "task-monitor", version: "1" },
    { capabilities: { tools: {} } },
  );
  try {
    server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: session.tools.flatMap(({ function: fn }) =>
        tools.some((t) => t.name === fn.name)
          ? [
              {
                name: fn.name,
                description: fn.description,
                inputSchema: fn.parameters,
                annotations: { readOnlyHint: !session.mutationToolNames.has(fn.name) },
              },
            ]
          : [],
      ),
    }));
    server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
      try {
        return await call(params.name, params.arguments ?? {});
      } catch {
        return denied;
      }
    });
    const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
    await server.connect(transport);
    const request = new Request("http://localhost/internal/telegram/monitor/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
    });
    return await transport.handleRequest(request, { parsedBody: body });
  } finally {
    await server.close();
  }
}
