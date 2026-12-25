import assert from "node:assert/strict";
import test from "node:test";
import {
  addressesAssistant,
  assistantNameSchema,
  mentionsNewName,
} from "./telegram-assistant-name.js";

test("a name is a direct address at the start of a message, with an actual boundary", () => {
  for (const text of [
    "Лира",
    "  ЛИРА, помоги",
    "Лира\nсделай",
    "Лира!",
    "лира как дела?",
    "Лира—ты тут?",
  ]) {
    assert.equal(addressesAssistant(text, "Лира"), true, text);
  }
  for (const text of [
    "Лирам",
    "Лира-2",
    "Лира_2",
    "Лира123",
    "Лирами",
    "Где Лира?",
    "«Лира», это пример",
    "@лира",
    "/Лира",
  ]) {
    assert.equal(addressesAssistant(text, "Лира"), false, text);
  }
  assert.equal(addressesAssistant("Чёрная   кошка: привет", "Чёрная кошка"), true);
  assert.equal(addressesAssistant("Е\u0308ж, привет", "Ёж"), true);
  assert.equal(addressesAssistant("Hermes", null), false);
});

test("only literal user-supplied names are accepted", () => {
  for (const name of ["Лира", "R2-D2", "Альфа 2", "阿青", "O’Neil"]) {
    assert.equal(assistantNameSchema.safeParse(name).success, true);
    assert.ok(mentionsNewName("Теперь ты «" + name + "»", name));
  }
  for (const bad of [
    "",
    "  ",
    "имя\nкоманда",
    "/run",
    "@друг",
    "<b>я</b>",
    "А".repeat(49),
    "123",
    ".*",
    "a|b",
  ]) {
    assert.equal(assistantNameSchema.safeParse(bad).success, false, bad);
  }
  assert.ok(!mentionsNewName("Назову тебя Малира", "Лира"));
  assert.ok(!mentionsNewName("выбери сам", "Лира"));
  assert.ok(mentionsNewName("I'll call you 'Lira'", "Lira"));
  assert.ok(!mentionsNewName("Call yourself Lira-2", "Lira"));
});
