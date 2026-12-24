import assert from "node:assert/strict";
import test from "node:test";
import { parseMonitorCommand } from "./telegram-monitor-rules.js";

test("addressed rules preserve the author's instructions, including free-form conditions", () => {
  const instruction = "Если увидишь «Нужна помощь», уточни, что мешает";
  assert.deepEqual(parseMonitorCommand(", а теперь делай вот так: " + instruction), {
    kind: "save",
    id: null,
    instruction,
    literal: "Нужна помощь",
  });
  const semantic = "При обсуждении нового срока спроси, кто его согласовал";
  assert.deepEqual(parseMonitorCommand("Запомни правило: " + semantic), {
    kind: "save",
    id: null,
    instruction: semantic,
    literal: null,
  });
  assert.deepEqual(parseMonitorCommand("Когда в чате о чём-то договорятся, подведи итог"), {
    kind: "save",
    id: null,
    instruction: "Когда в чате о чём-то договорятся, подведи итог",
    literal: null,
  });
  assert.deepEqual(parseMonitorCommand("Измени правило №3: " + semantic), {
    kind: "save",
    id: 3,
    instruction: semantic,
    literal: null,
  });
  assert.deepEqual(parseMonitorCommand("Покажи правила"), { kind: "list" });
  assert.deepEqual(parseMonitorCommand("Забудь правило 3"), { kind: "remove", id: 3 });
  assert.deepEqual(parseMonitorCommand("удали все правила"), { kind: "clear" });
});
test("ordinary questions and task requests stay with the existing assistant", () => {
  for (const text of [
    "Если дедлайн завтра, что у нас осталось?",
    "Когда следующая встреча?",
    "Если можешь, покажи задачи",
    "Покажи открытые задачи",
    "Объясни, если увидишь ошибку, почему она возникла",
    "Создай задачу проверить правила",
  ]) {
    assert.equal(parseMonitorCommand(text), null);
  }
});
