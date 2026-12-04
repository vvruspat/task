import assert from "node:assert/strict";
import test from "node:test";
import { AgentProgressReply } from "./agent-progress-reply.js";
import type { TelegramReplyAction } from "./message-handler.js";
import type { TelegramReplySender } from "./telegram-sender.js";

const target = {
  kind: "reply",
  telegramChatId: "-42",
  replyToMessageId: "7",
  telegramThreadId: "3",
} as const;
const finalReply: TelegramReplyAction = { ...target, text: "Готово." };

test("slow requests show the latest stage and elapsed time, then finish after any pending edit", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  let release = (): void => {};
  const pendingEdit = new Promise<void>((resolve) => {
    release = resolve;
  });
  const edits: string[] = [];
  const sender: TelegramReplySender = {
    async sendReply(reply) {
      assert.deepEqual(reply, { ...target, text: "Готовлю запрос…", progressEmoji: "⏳" });
      return { messageId: "15", usedPlainEmoji: true };
    },
    async editReply(messageId, reply) {
      assert.equal(messageId, "15");
      edits.push(reply.text);
      if (edits.length === 2) await pendingEdit;
      return { messageId };
    },
  };
  const progress = new AgentProgressReply(sender, target, console);
  progress.report("Готовлю запрос");
  await Promise.resolve();
  progress.report("Анализирую запрос");
  progress.report("Ищу задачу");
  t.mock.timers.tick(5000);
  await Promise.resolve();
  t.mock.timers.tick(5000);
  const finished = progress.finish(finalReply);
  t.mock.timers.tick(20_000);
  assert.deepEqual(edits, ["⌛ Ищу задачу… · 5 с", "⏳ Ищу задачу… · 10 с"]);
  release();
  assert.deepEqual(await finished, { messageId: "15" });
  t.mock.timers.tick(20_000);
  assert.deepEqual(edits, ["⌛ Ищу задачу… · 5 с", "⏳ Ищу задачу… · 10 с", "Готово."]);
});

for (const failure of ["send", "edit"]) {
  test(`delivers the result when Telegram fails to ${failure} the status message`, async () => {
    const sent: TelegramReplyAction[] = [];
    const errors: unknown[] = [];
    const sender: TelegramReplySender = {
      async sendReply(reply) {
        sent.push(reply);
        if (failure === "send" && sent.length === 1) throw new Error("Cannot send status");
        return { messageId: String(sent.length) };
      },
      async editReply() {
        throw new Error("Message was deleted");
      },
    };
    const progress = new AgentProgressReply(sender, target, {
      error: (error) => errors.push(error),
    });
    progress.report("Готовлю запрос");
    assert.deepEqual(await progress.finish(finalReply), { messageId: "2" });
    assert.equal(errors.length, 1);
    assert.deepEqual(sent[1], finalReply);
  });
}
