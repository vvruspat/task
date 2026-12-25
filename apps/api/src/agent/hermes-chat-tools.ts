import { ToolSchema } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { assistantNameSchema } from "../telegram/telegram-assistant-name.js";
import type { MonitorRuleCommand } from "../telegram/telegram-monitor.contracts.js";
import type { TelegramMonitorService } from "../telegram/telegram-monitor.controller.js";
import type { TelegramAgentRuntimeRequest } from "./agent.runtime.js";
import type { AgentMcpSession } from "./agent-mcp-session.js";

const ruleId = z.number().int().positive().max(2147483647);
const instruction = z
  .string()
  .trim()
  .min(1)
  .max(1000)
  .describe(
    "Self-contained instruction for future invocations. Preserve the user's intent, names, constraints and language.",
  );
const save = z.strictObject({
  id: ruleId.optional().describe("Only to replace an existing rule"),
  instruction,
  literal: z
    .string()
    .trim()
    .min(1)
    .max(128)
    .optional()
    .describe("Optional exact substring prefilter. Omit for semantic conditions."),
  automation: z
    .boolean()
    .describe(
      "Grant automatic use of task tools only if explicitly requested. Otherwise only replies are allowed.",
    ),
});
const schedule = z.strictObject({
  id: ruleId.optional().describe("Only to replace an existing rule"),
  instruction,
  weekdays: z
    .array(z.number().int().min(1).max(7))
    .min(1)
    .max(7)
    .describe("ISO weekdays, 1 Monday through 7 Sunday"),
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .describe("Local 24 hour HH:mm"),
  zone: z
    .string()
    .min(1)
    .max(80)
    .describe("IANA zone such as Europe/Berlin, UTC or Etc/GMT-1 for fixed CET (UTC+1)"),
});
const manage = z.strictObject({
  action: z.enum(["list", "remove", "enable", "disable", "clear"]),
  id: ruleId.optional(),
});

function commandFor(name: string, args: Record<string, unknown>): MonitorRuleCommand {
  if (name === "chat_rule_save") {
    const input = save.parse(args);
    return {
      kind: "save",
      id: input.id ?? null,
      instruction: input.instruction,
      literal: input.literal ?? null,
      ...(input.automation ? { automation: true } : {}),
    };
  }
  if (name === "chat_schedule_post") {
    const { id, instruction, weekdays, time, zone } = schedule.parse(args);
    if (new Set(weekdays).size !== weekdays.length || !(zone === "UTC" || zone.includes("/")))
      throw new Error("Invalid schedule");
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return {
      kind: "save",
      id: id ?? null,
      instruction,
      literal: null,
      automation: true,
      schedule: { weekdays, time, zone },
    };
  }
  const { action, id } = manage.parse(args);
  if (action === "list" || action === "clear") {
    if (id !== undefined) throw new Error("Unexpected id");
    return { kind: action };
  }
  if (id === undefined) throw new Error("Missing rule id");
  return action === "remove"
    ? { kind: "remove", id }
    : { kind: "automation", id, enabled: action === "enable" };
}

function define(
  name: string,
  description: string,
  schema: z.ZodObject,
): AgentMcpSession["tools"][number] {
  return {
    type: "function",
    function: {
      name,
      description,
      parameters: ToolSchema.shape.inputSchema.parse(z.toJSONSchema(schema, { target: "draft-7" })),
    },
  };
}

const setName = z.strictObject({ name: assistantNameSchema });
const nameTool = define(
  "assistant_set_name",
  "Set or replace your own name for all connected Telegram chats in this workspace. Only on the owner's explicit request to name the assistant. Use the name from the current text in the nominative case. Never save a rule for name recognition. Never rename a user or a project with this tool.",
  setName,
);

const chatTools = [
  define(
    "chat_rule_save",
    "Save an ongoing instruction triggered by future messages in this chat/topic. Use only on explicit request. Never configure a name or how to address the assistant via a rule. For time triggers use chat_schedule_post.",
    save,
  ),
  define(
    "chat_schedule_post",
    "Schedule recurring standalone posts in this Telegram chat/topic. On each run Hermes can read current task, project, status and member data. Do not promise delivery until the tool confirms registration and sending is enabled.",
    schedule,
  ),
  define(
    "chat_rules",
    "List, pause, resume, or remove rules and schedules in this chat/topic. Use id for remove, enable and disable. Clear deletes ALL and requires an explicit request.",
    manage,
  ),
];

export function withChatTools(
  session: AgentMcpSession,
  request: TelegramAgentRuntimeRequest,
  monitor: Pick<TelegramMonitorService, "manageResult" | "setAssistantName">,
  owner = false,
): AgentMcpSession {
  const { input, context } = request;
  const sourceMessageId = input.sourceMessageId;
  if (!sourceMessageId) return session;
  const tools = owner ? [...chatTools, nameTool] : chatTools;
  const names = new Set(tools.map((t) => t.function.name));
  if (session.tools.some((t) => names.has(t.function.name)))
    throw new Error("Duplicate chat tool.");
  return {
    ...session,
    tools: [...session.tools, ...tools],
    mutationToolNames: new Set([...session.mutationToolNames, ...names]),
    async call(call) {
      if (!names.has(call.toolName)) return session.call(call);
      const actor = {
        workspaceId: context.workspaceId,
        userId: context.userId,
        telegramChatId: input.telegramChatId,
      };
      const { ok, message } =
        call.toolName === nameTool.function.name
          ? await monitor.setAssistantName({
              ...actor,
              telegramId: input.telegramId,
              name: setName.parse(call.arguments).name,
            })
          : await monitor.manageResult({
              ...actor,
              telegramThreadId: input.telegramThreadId ?? null,
              sourceMessageId,
              command: commandFor(call.toolName, call.arguments),
            });
      return {
        toolName: call.toolName,
        arguments: call.arguments,
        status: ok ? "success" : "error",
        error: ok ? null : message,
        completedAt: new Date(),
        result: { message },
      };
    },
  };
}
