import assert from "node:assert/strict";
import test from "node:test";
import { BadRequestException } from "@nestjs/common";
import { ParseUpdateTelegramConnectionSettingsBodyPipe } from "./integrations.dto.js";

test("monitoring requires consent, a bounded unique project list and validated IDs", () => {
  const pipe = new ParseUpdateTelegramConnectionSettingsBodyPipe();
  const id = "abcd1111-1111-4111-8111-111111111111";
  const value = { conversationHistoryAccess: true, monitorProjectIds: [id] };
  assert.deepEqual(pipe.transform(value), value);
  const clearContext = {
    conversationHistoryAccess: true,
    monitorProjectIds: [],
    preserveMonitorRules: true,
  };
  assert.deepEqual(pipe.transform(clearContext), clearContext);
  assert.throws(
    () => pipe.transform({ ...clearContext, preserveMonitorRules: "false" }),
    BadRequestException,
  );
  for (const invalid of [
    null,
    "all",
    [id, id.toUpperCase()],
    ["abc"],
    Array.from({ length: 9 }, (_, i) => id.slice(0, -1) + String(i)),
  ]) {
    assert.throws(
      () => pipe.transform({ ...value, monitorProjectIds: invalid }),
      BadRequestException,
    );
  }
  assert.throws(
    () => pipe.transform({ ...value, conversationHistoryAccess: false }),
    BadRequestException,
  );
});

test("Telegram connection settings parser accepts a boolean history switch", () => {
  const pipe = new ParseUpdateTelegramConnectionSettingsBodyPipe();

  assert.deepEqual(pipe.transform({ conversationHistoryAccess: false }), {
    conversationHistoryAccess: false,
  });
});

test("Telegram connection settings parser rejects malformed external payloads", () => {
  const pipe = new ParseUpdateTelegramConnectionSettingsBodyPipe();

  assert.throws(() => pipe.transform({ conversationHistoryAccess: "yes" }), BadRequestException);
  assert.throws(() => pipe.transform({}), BadRequestException);
  assert.throws(() => pipe.transform(null), BadRequestException);
});
