import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CallToolResultSchema, type Tool } from "@modelcontextprotocol/sdk/types.js";
import { sharedMcpTools, toZodRawShape } from "@task/mcp-server";
import * as z from "zod/v4";
import type { AgentRuntimeToolCall, TelegramAgentRuntimeContext } from "./agent.runtime.js";
import type {
  AgentToolOperationCall,
  AgentToolOperationDispatcher,
} from "./agent-tool-dispatcher.js";
import { workflowTools } from "./agent-workflow-tools.js";

const toolOutcome = z.object({
  result: z.record(z.string(), z.unknown()).nullable(),
  status: z.enum(["pending", "success", "error"]),
  error: z.string().nullable(),
  completedAt: z.iso.datetime().nullable(),
});

export type AgentMcpSession = {
  tools: Array<{
    type: "function";
    function: { name: string; description: string; parameters: Tool["inputSchema"] };
  }>;
  mutationToolNames: ReadonlySet<string>;
  call(call: AgentToolOperationCall): Promise<AgentRuntimeToolCall>;
  close(): Promise<void>;
};

export async function openAgentMcpSession(
  dispatcher: AgentToolOperationDispatcher,
  context: TelegramAgentRuntimeContext,
): Promise<AgentMcpSession> {
  const integrationTools =
    (await dispatcher.listToolDefinitions?.({
      userId: context.userId,
      workspaceId: context.workspaceId,
    })) ?? [];
  const server = new McpServer({ name: "task-agent", version: "1" });
  const client = new Client({ name: "task-openrouter", version: "1" });
  const modelNames = new Map<string, string>();
  const protocolNames = new Map<string, string>();

  function register(
    modelName: string,
    name: string,
    description: string,
    shape: Record<string, z.ZodType>,
    readOnly: boolean,
  ): void {
    if (modelNames.has(name) || protocolNames.has(modelName)) {
      throw new Error(`Duplicate agent tool definition ${modelName}.`);
    }
    modelNames.set(name, modelName);
    protocolNames.set(modelName, name);
    protocolNames.set(name, name);
    server.registerTool(
      name,
      { description, inputSchema: z.strictObject(shape), annotations: { readOnlyHint: readOnly } },
      async (args, extra) => {
        const callId = extra._meta?.["task/callId"];
        if (typeof callId !== "string") throw new Error("Missing agent tool call id.");
        const outcome = await dispatcher.dispatchToolCall(
          { callId, toolName: modelName, arguments: args },
          context,
        );
        return {
          content: [],
          structuredContent: {
            result: outcome.result,
            status: outcome.status,
            error: outcome.error,
            completedAt: outcome.completedAt?.toISOString() ?? null,
          },
        };
      },
    );
  }

  for (const [modelName, tool] of Object.entries(sharedMcpTools)) {
    const { workspaceId: _workspaceId, userId: _userId, ...shape } = tool.inputSchema;
    register(modelName, tool.name, tool.description, shape, tool.annotations.readOnlyHint);
  }
  for (const tool of [...workflowTools, ...integrationTools]) {
    register(
      tool.name,
      tool.name,
      tool.description,
      toZodRawShape(tool.inputSchema),
      tool.readOnly,
    );
  }

  // Persisted conversations can still contain these earlier function names.
  const legacyAliases = {
    "tasks.create": "task_create",
    "task.create": "task_create",
    "task_skill.create": "task_skill_create",
    "project.create": "project_create",
    "task.set_assignee": "task_set_assignee",
    "task.set_status": "task_set_status",
    "task.add_link_attachment": "attachment.add_link",
  };
  for (const [alias, name] of Object.entries(legacyAliases)) protocolNames.set(alias, name);

  async function close(): Promise<void> {
    try {
      await client.close();
    } finally {
      await server.close();
    }
  }
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const tools: AgentMcpSession["tools"] = [];
    const mutationToolNames = new Set<string>();
    let cursor: string | undefined;
    do {
      const page = await client.listTools(cursor === undefined ? {} : { cursor });
      for (const tool of page.tools) {
        const name = modelNames.get(tool.name);
        if (name === undefined) throw new Error(`Unmapped MCP tool ${tool.name}.`);
        tools.push({
          type: "function",
          function: { name, description: tool.description ?? name, parameters: tool.inputSchema },
        });
        if (!tool.annotations?.readOnlyHint) mutationToolNames.add(name);
      }
      cursor = page.nextCursor;
    } while (cursor !== undefined);

    for (const [alias, protocolName] of protocolNames) {
      const modelName = modelNames.get(protocolName);
      if (modelName !== undefined && mutationToolNames.has(modelName)) mutationToolNames.add(alias);
    }

    return {
      tools,
      mutationToolNames,
      close,
      async call(call) {
        const name = protocolNames.get(call.toolName);
        if (name === undefined) throw new Error(`Unsupported agent tool: ${call.toolName}`);
        const { workspaceId, userId, ...args } = call.arguments;
        if (
          (workspaceId !== undefined && workspaceId !== context.workspaceId) ||
          (userId !== undefined && userId !== context.userId)
        ) {
          throw new Error("Agent tool scope does not match the current user and workspace.");
        }
        const response = CallToolResultSchema.parse(
          await client.callTool({ name, arguments: args, _meta: { "task/callId": call.callId } }),
        );
        if (response.isError) {
          const message = response.content.find((item) => item.type === "text");
          throw new Error(message?.text ?? "MCP tool execution failed.");
        }
        const result = toolOutcome.parse(response.structuredContent);
        return {
          ...result,
          toolName: call.toolName,
          arguments: call.arguments,
          completedAt: result.completedAt === null ? null : new Date(result.completedAt),
        };
      },
    };
  } catch (error) {
    await close();
    throw error;
  }
}
