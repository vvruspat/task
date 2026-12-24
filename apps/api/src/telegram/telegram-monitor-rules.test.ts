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
test("only explicit auto rules authorize actions", () => {
  const instruction = "Если увидишь «решили», создай задачу";
  assert.deepEqual(parseMonitorCommand("Автоправило: " + instruction), {
    kind: "save",
    automation: true,
    id: null,
    instruction,
    literal: "решили",
  });
  assert.deepEqual(parseMonitorCommand("включи действия для правила №5"), {
    kind: "automation",
    id: 5,
    enabled: true,
  });
  assert.deepEqual(parseMonitorCommand("отключи действия для правила 5"), {
    kind: "automation",
    id: 5,
    enabled: false,
  });
  assert.equal(parseMonitorCommand("Можно включить действия для правила 5?"), null);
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
