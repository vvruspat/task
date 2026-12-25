import { createHmac, randomUUID } from "node:crypto";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { z } from "zod";
import { hermesTelegramEnabled, monitorConfig } from "../telegram/telegram-monitor.config.js";
// biome-ignore lint/style/useImportType: Nest constructor injection requires the provider value.
import { TelegramMonitorService } from "../telegram/telegram-monitor.controller.js";
import {
  type AgentRuntime,
  type AgentRuntimeResult,
  type AgentRuntimeToolCall,
  describeToolCall,
  formatAgentSystemPrompt,
  type TelegramAgentRuntimeRequest,
} from "./agent.runtime.js";
import { type AgentMcpSession, openAgentMcpSession } from "./agent-mcp-session.js";
// biome-ignore lint/style/useImportType: Nest constructor injection requires the provider value.
import { BackendAgentToolOperationDispatcher } from "./backend-agent-tool-dispatcher.js";
import { withChatTools } from "./hermes-chat-tools.js";
import { serveAgentMcp } from "./monitor-mcp.service.js";

const answer = z.strictObject({
  model: z.string().min(1).max(200),
  reply: z.string().trim().min(1).max(4000).nullable(),
});
const timeoutMs = 120000;
type Turn = {
  session: AgentMcpSession;
  request: TelegramAgentRuntimeRequest;
  calls: AgentRuntimeToolCall[];
  remaining: number;
  expires: number;
};

function workerUrl(): URL {
  const url = new URL(process.env["HERMES_TELEGRAM_URL"] ?? "");
  const internal =
    url.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]", "task-hermes"].includes(url.hostname);
  if (
    (!internal && url.protocol !== "https:") ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  )
    throw new Error("Invalid Hermes endpoint");
  return new URL("/turn", url);
}

@Injectable()
export class HermesTelegramRuntime implements AgentRuntime {
  // A turn is local to the API process holding the Telegram request. Never recreate
  // a session from a bearer token after restart, expiry or completion.
  private readonly turns = new Map<string, Turn>();
  constructor(
    private readonly dispatcher: BackendAgentToolOperationDispatcher,
    private readonly monitor: TelegramMonitorService,
  ) {}

  async handleTelegramRequest(request: TelegramAgentRuntimeRequest): Promise<AgentRuntimeResult> {
    const { input, context } = request;
    const token = "turn-" + randomUUID();
    const calls: AgentRuntimeToolCall[] = [];
    const base = {
      normalizedIntent: { kind: "hermes", source: "telegram", ambient: input.ambient === true },
      tokenUsage: null,
      cost: null,
      toolCalls: calls,
    };
    let raw: AgentMcpSession | undefined;
    try {
      const config = monitorConfig();
      if (!config || !hermesTelegramEnabled(context.workspaceId))
        throw new Error("Hermes is not configured");
      const url = workerUrl();
      raw = await openAgentMcpSession(this.dispatcher, { ...context, inputText: input.inputText });
      const profile = await this.monitor.assistantProfile({
        workspaceId: context.workspaceId,
        telegramChatId: input.telegramChatId,
        telegramId: input.telegramId,
      });
      const session = withChatTools(raw, request, this.monitor, profile?.owner === true);
      const expires = Date.now() + timeoutMs;
      this.turns.set(token, { request, session, calls, expires, remaining: 32 });
      const body = JSON.stringify({
        token,
        expires,
        tools: session.tools.map((t) => t.function.name),
        prompt: formatAgentSystemPrompt(context.projectId),
        context: {
          text: input.inputText,
          addressed: !input.ambient,
          assistantName: profile?.name ?? null,
          now: new Date().toISOString(),
          attachments: input.attachments.map((item) =>
            item.kind === "photo"
              ? { kind: item.kind }
              : { kind: item.kind, fileName: item.fileName, mimeType: item.mimeType },
          ),
        },
      });
      const response = await fetch(url, {
        method: "POST",
        body,
        redirect: "error",
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          "Content-Type": "application/json",
          "x-task-signature": createHmac("sha256", config.secret).update(body).digest("hex"),
        },
      });
      if (!response.ok) throw new Error("Hermes unavailable");
      const { model, reply } = answer.parse(await response.json());
      if (!input.ambient && !reply) throw new Error("Missing reply");
      return {
        ...base,
        status: calls.some((c) => c.status === "pending") ? "waiting_confirmation" : "completed",
        model,
        finalResponse: reply ?? "",
        error: null,
      };
    } catch {
      return {
        ...base,
        status: "failed",
        model: null,
        error: "Hermes turn failed",
        finalResponse: input.ambient
          ? ""
          : "Hermes не смог завершить запрос. Проверь результат перед повтором.",
      };
    } finally {
      this.turns.delete(token);
      await raw?.close();
    }
  }

  async handleMcp(token: string, body: unknown): Promise<Response> {
    const turn = this.turns.get(token);
    if (
      !turn ||
      Array.isArray(body) ||
      turn.expires <= Date.now() ||
      !hermesTelegramEnabled(turn.request.context.workspaceId)
    )
      throw new UnauthorizedException();
    const { session, calls, request } = turn;
    const tools = session.tools.map((t) => t.function);
    return serveAgentMcp(session, tools, body, async (name, args) => {
      if (
        this.turns.get(token) !== turn ||
        turn.expires <= Date.now() ||
        turn.remaining <= 0 ||
        !tools.some((t) => t.name === name) ||
        "userId" in args ||
        "workspaceId" in args
      )
        throw new UnauthorizedException();
      turn.remaining--;
      const call = { callId: randomUUID(), toolName: name, arguments: args };
      request.onProgress?.({ id: call.callId, label: describeToolCall(call), state: "running" });
      let outcome: AgentRuntimeToolCall;
      try {
        outcome = await session.call(call);
      } catch {
        outcome = {
          toolName: name,
          arguments: args,
          result: null,
          status: "error",
          error: "Invalid or unavailable tool call",
          completedAt: new Date(),
        };
      }
      calls.push(outcome);
      return {
        isError: outcome.status === "error",
        content: [
          {
            type: "text",
            text: JSON.stringify({
              status: outcome.status,
              result: outcome.result,
              error: outcome.error,
            }),
          },
        ],
      };
    });
  }
}
