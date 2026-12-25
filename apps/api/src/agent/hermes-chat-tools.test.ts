import assert from "node:assert/strict";
import test from "node:test";
import type { MonitorRuleRequest } from "../telegram/telegram-monitor.contracts.js";
import { withChatTools } from "./hermes-chat-tools.js";

test("Hermes chat tools accept structured instructions, always bound to the current actor, chat and topic", async () => {
  const seen: MonitorRuleRequest[] = [];
  const chat = withChatTools(
    {
      tools: [],
      mutationToolNames: new Set(),
      async close() {},
      async call() {
        throw new Error("Unexpected fallback");
      },
    },
    {
      input: {
        telegramId: "123",
        telegramChatId: "-8",
        telegramThreadId: "1234",
        sourceMessageId: "5",
        inputText: "Frei formuliert",
        attachments: [],
      },
      context: { workspaceId: "space", userId: "actor" },
    },
    {
      async setAssistantName() {
        throw new Error("Non-owner rename");
      },
      async manageResult(request) {
        seen.push(request);
        return { ok: request.command.kind === "save", message: "result" };
      },
    },
  );
  const call = (toolName: string, args: Record<string, unknown>) =>
    chat.call({ toolName, arguments: args, callId: "test" });
  assert.ok(!chat.tools.some((tool) => tool.function.name === "assistant_set_name"));
  const instruction = "Informe semanal";
  const valid = { instruction, weekdays: [1, 5], zone: "Europe/Madrid", time: "09:00" };
  for (const invalid of [
    { weekdays: [] },
    { weekdays: [8] },
    { weekdays: [2, 2] },
    { zone: "Unknown/City" },
    { time: "24:00" },
    { telegramChatId: "-99" },
    { userId: "other" },
  ]) {
    await assert.rejects(call("chat_schedule_post", { ...valid, ...invalid }));
  }
  assert.equal(seen.length, 0);
  assert.equal((await call("chat_schedule_post", valid)).status, "success");
  assert.deepEqual(seen[0], {
    workspaceId: "space",
    userId: "actor",
    telegramChatId: "-8",
    telegramThreadId: "1234",
    sourceMessageId: "5",
    command: {
      kind: "save",
      instruction,
      id: null,
      automation: true,
      literal: null,
      schedule: { weekdays: [1, 5], zone: "Europe/Madrid", time: "09:00" },
    },
  });
  await call("chat_rule_save", {
    instruction: "Wenn es Fragen gibt, frage nach dem Termin",
    automation: false,
  });
  assert.equal(seen[1]?.command.kind, "save");
  assert.equal((await call("chat_rules", { action: "remove", id: 2 })).status, "error");
  assert.deepEqual(seen[2]?.command, { kind: "remove", id: 2 });
});
