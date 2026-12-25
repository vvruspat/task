import assert from "node:assert/strict";
import test from "node:test";
import { assistantNameSchema } from "./telegram-assistant-name.js";

test("the name tool accepts the display name chosen by Hermes within database limits", () => {
  for (const name of ["Лира", "T-42", "🦊", "Лёгкий Ветер", "水"]) {
    assert.equal(assistantNameSchema.parse(name), name);
  }
  for (const bad of [null, 123, "   ", "a".repeat(49)]) {
    assert.equal(assistantNameSchema.safeParse(bad).success, false);
  }
});
