import assert from "node:assert/strict";
import test from "node:test";
import { BadRequestException } from "@nestjs/common";
import {
  LinkedTelegramIdentityDto,
  ParseRecordTelegramChatMessageBodyPipe,
  ParseResolveTelegramContextBodyPipe,
  ParseTelegramConfirmationCallbackBodyPipe,
  ParseVerifyTelegramMiniAppInitDataBodyPipe,
  TelegramConfirmationCallbackResultDto,
  TelegramContextResolutionDto,
  VerifiedTelegramMiniAppInitDataDto,
} from "./telegram.dto.js";

test("ParseRecordTelegramChatMessageBodyPipe validates persisted Telegram text", () => {
  const pipe = new ParseRecordTelegramChatMessageBodyPipe();

  assert.deepEqual(
    pipe.transform({
      telegramChatId: "-100987654321",
      telegramMessageId: "42",
      telegramThreadId: "17",
      replyToTelegramMessageId: null,
      senderTelegramId: "123456789",
      senderDisplayName: " Alex (@alex) ",
      senderIsBot: false,
      text: " Решили выпустить релиз в пятницу ",
      sentAt: "2026-08-08T00:20:00Z",
    }),
    {
      telegramChatId: "-100987654321",
      telegramMessageId: "42",
      telegramThreadId: "17",
      replyToTelegramMessageId: null,
      senderTelegramId: "123456789",
      senderDisplayName: "Alex (@alex)",
      senderIsBot: false,
      text: "Решили выпустить релиз в пятницу",
      sentAt: "2026-08-08T00:20:00.000Z",
    },
  );
});

test("ParseRecordTelegramChatMessageBodyPipe rejects empty text and malformed metadata", () => {
  const pipe = new ParseRecordTelegramChatMessageBodyPipe();
  const valid = {
    telegramChatId: "-100987654321",
    telegramMessageId: "42",
    senderTelegramId: "123456789",
    senderDisplayName: "Alex",
    senderIsBot: false,
    text: "Сообщение",
  };

  const observation = { attachment: "document: notes.pdf" };
  assert.deepEqual(pipe.transform({ ...valid, text: "", observation }).observation, observation);
  for (const invalid of [
    { ...valid, observation, senderIsBot: true },
    { ...valid, observation: { attachment: " " } },
    { ...valid, observation: { ...observation, fileId: "private" } },
    { ...valid, text: "", observation: { attachment: null } },
  ]) {
    assert.throws(() => pipe.transform(invalid), BadRequestException);
  }
  assert.throws(() => pipe.transform({ ...valid, text: " " }), BadRequestException);
  assert.throws(() => pipe.transform({ ...valid, senderIsBot: "false" }), BadRequestException);
  assert.throws(() => pipe.transform({ ...valid, sentAt: "not-a-date" }), BadRequestException);
  assert.throws(() => pipe.transform({ ...valid, telegramThreadId: "topic" }), BadRequestException);
});

test("ParseResolveTelegramContextBodyPipe validates stable Telegram identifiers", () => {
  const pipe = new ParseResolveTelegramContextBodyPipe();

  assert.deepEqual(
    pipe.transform({
      telegramId: "123456789",
      telegramChatId: "-100987654321",
      telegramUsername: "alex",
      firstName: "Alex",
      lastName: null,
    }),
    {
      telegramId: "123456789",
      telegramChatId: "-100987654321",
      telegramUsername: "alex",
      firstName: "Alex",
      lastName: null,
    },
  );
});

test("ParseResolveTelegramContextBodyPipe rejects usernames and malformed identifiers", () => {
  const pipe = new ParseResolveTelegramContextBodyPipe();

  assert.throws(() => pipe.transform(null), BadRequestException);
  assert.throws(
    () => pipe.transform({ telegramId: "@alex", telegramChatId: "123456789" }),
    BadRequestException,
  );
  assert.throws(
    () => pipe.transform({ telegramId: "-123456789", telegramChatId: "123456789" }),
    BadRequestException,
  );
  assert.throws(
    () => pipe.transform({ telegramId: "123456789", telegramChatId: "chat" }),
    BadRequestException,
  );
  assert.throws(
    () =>
      pipe.transform({
        telegramId: "123456789",
        telegramChatId: "123456789",
        telegramUsername: "@alex",
      }),
    BadRequestException,
  );
});

test("ParseVerifyTelegramMiniAppInitDataBodyPipe validates raw initData", () => {
  const pipe = new ParseVerifyTelegramMiniAppInitDataBodyPipe();

  assert.deepEqual(pipe.transform({ initData: "auth_date=1720468800&hash=abc" }), {
    initData: "auth_date=1720468800&hash=abc",
  });
});

test("ParseVerifyTelegramMiniAppInitDataBodyPipe rejects malformed initData payloads", () => {
  const pipe = new ParseVerifyTelegramMiniAppInitDataBodyPipe();

  assert.throws(() => pipe.transform(null), BadRequestException);
  assert.throws(() => pipe.transform({ initData: "" }), BadRequestException);
  assert.throws(() => pipe.transform({ initData: " auth_date=1720468800" }), BadRequestException);
  assert.throws(() => pipe.transform({ initData: 1720468800 }), BadRequestException);
});

test("TelegramContextResolutionDto preserves resolved context fields", () => {
  const dto = new TelegramContextResolutionDto({
    status: "resolved",
    userId: "22222222-2222-4222-8222-222222222222",
    workspaceId: "33333333-3333-4333-8333-333333333333",
    defaultProjectId: null,
  });

  assert.deepEqual(
    { ...dto },
    {
      status: "resolved",
      userId: "22222222-2222-4222-8222-222222222222",
      workspaceId: "33333333-3333-4333-8333-333333333333",
      defaultProjectId: null,
    },
  );
});

test("ParseTelegramConfirmationCallbackBodyPipe validates confirmation callback payloads", () => {
  const pipe = new ParseTelegramConfirmationCallbackBodyPipe();

  assert.deepEqual(
    pipe.transform({
      telegramId: "123456789",
      telegramChatId: "-100987654321",
      confirmationRequestId: "11111111-1111-4111-8111-111111111111",
      action: "confirm",
    }),
    {
      telegramId: "123456789",
      telegramChatId: "-100987654321",
      confirmationRequestId: "11111111-1111-4111-8111-111111111111",
      action: "confirm",
    },
  );
});

test("ParseTelegramConfirmationCallbackBodyPipe rejects malformed callback payloads", () => {
  const pipe = new ParseTelegramConfirmationCallbackBodyPipe();

  assert.throws(() => pipe.transform(null), BadRequestException);
  assert.throws(
    () =>
      pipe.transform({
        telegramId: "123456789",
        telegramChatId: "-100987654321",
        confirmationRequestId: "not-a-uuid",
        action: "confirm",
      }),
    BadRequestException,
  );
  assert.throws(
    () =>
      pipe.transform({
        telegramId: "123456789",
        telegramChatId: "-100987654321",
        confirmationRequestId: "11111111-1111-4111-8111-111111111111",
        action: "approve",
      }),
    BadRequestException,
  );
});

test("TelegramConfirmationCallbackResultDto preserves callback result fields", () => {
  const dto = new TelegramConfirmationCallbackResultDto({
    confirmationRequestId: "11111111-1111-4111-8111-111111111111",
    action: "cancel",
    status: "cancelled",
  });

  assert.deepEqual(
    { ...dto },
    {
      confirmationRequestId: "11111111-1111-4111-8111-111111111111",
      action: "cancel",
      status: "cancelled",
    },
  );
});

test("VerifiedTelegramMiniAppInitDataDto preserves stable identity fields", () => {
  const dto = new VerifiedTelegramMiniAppInitDataDto({
    telegramId: "123456789",
    authDate: "1720468800",
    telegramUsername: "alex",
    firstName: "Alex",
    lastName: null,
  });

  assert.deepEqual(
    { ...dto },
    {
      telegramId: "123456789",
      authDate: "1720468800",
      telegramUsername: "alex",
      firstName: "Alex",
      lastName: null,
    },
  );
});

test("LinkedTelegramIdentityDto preserves linked identity fields", () => {
  const dto = new LinkedTelegramIdentityDto({
    telegramId: "123456789",
    userId: "22222222-2222-4222-8222-222222222222",
  });

  assert.deepEqual(
    { ...dto },
    {
      telegramId: "123456789",
      userId: "22222222-2222-4222-8222-222222222222",
    },
  );
});
