import assert from "node:assert/strict";
import test from "node:test";
import type { TelegramReplyAction } from "./message-handler.js";
import {
  createTelegramConfirmationInlineKeyboard,
  createTelegramReplySender,
  type TelegramBotApiFetch,
  type TelegramBotApiFetchInit,
  TelegramReplySenderError,
} from "./telegram-sender.js";

const replyAction: TelegramReplyAction = {
  kind: "reply",
  telegramChatId: "-100987654321",
  replyToMessageId: "20",
  text: "Сначала привяжи Telegram к аккаунту tAsk через Mini App.",
};
const confirmationRequestId = "11111111-1111-4111-8111-111111111111";

test("TelegramReplySender posts reply actions through Telegram sendMessage", async () => {
  const fetch = new RecordingTelegramBotApiFetch({ ok: true, result: { message_id: 45 } });
  const sender = createTelegramReplySender({
    botToken: "123456:telegram-token",
    apiBaseUrl: "https://telegram.example.test/",
    fetch: fetch.call,
  });

  assert.deepEqual(await sender.sendReply(replyAction), { messageId: "45" });
  assert.equal(
    fetch.lastInput,
    "https://telegram.example.test/bot123456:telegram-token/sendMessage",
  );
  assert.deepEqual(fetch.lastInit, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      chat_id: "-100987654321",
      text: "Сначала привяжи Telegram к аккаунту tAsk через Mini App.",
      parse_mode: "HTML",
      reply_parameters: {
        message_id: 20,
        allow_sending_without_reply: true,
      },
    }),
  });
});

test("TelegramReplySender sends non-threaded messages when reply message id is absent", async () => {
  const fetch = new RecordingTelegramBotApiFetch({ ok: true, result: { message_id: 46 } });
  const sender = createTelegramReplySender({
    botToken: "123456:telegram-token",
    fetch: fetch.call,
  });

  assert.deepEqual(
    await sender.sendReply({
      kind: "reply",
      telegramChatId: "123456789",
      replyToMessageId: null,
      text: "Не смог прочитать сообщение Telegram.",
    }),
    { messageId: "46" },
  );
  assert.deepEqual(fetch.lastInit, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      chat_id: "123456789",
      text: "Не смог прочитать сообщение Telegram.",
      parse_mode: "HTML",
    }),
  });
});

test("TelegramReplySender serializes inline keyboard reply markup", async () => {
  const fetch = new RecordingTelegramBotApiFetch({ ok: true, result: { message_id: 48 } });
  const sender = createTelegramReplySender({
    botToken: "123456:telegram-token",
    fetch: fetch.call,
  });

  assert.deepEqual(
    await sender.sendReply({
      ...replyAction,
      inlineKeyboard: createTelegramConfirmationInlineKeyboard(confirmationRequestId),
    }),
    { messageId: "48" },
  );
  assert.deepEqual(fetch.lastInit, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      chat_id: "-100987654321",
      text: "Сначала привяжи Telegram к аккаунту tAsk через Mini App.",
      parse_mode: "HTML",
      reply_parameters: {
        message_id: 20,
        allow_sending_without_reply: true,
      },
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "Подтвердить",
              callback_data: `task:confirmation:${confirmationRequestId}:confirm`,
            },
            {
              text: "Отменить",
              callback_data: `task:confirmation:${confirmationRequestId}:cancel`,
            },
          ],
        ],
      },
    }),
  });
});

test("TelegramReplySender serializes Telegram login URL buttons", async () => {
  const fetch = new RecordingTelegramBotApiFetch({ ok: true, result: { message_id: 50 } });
  const sender = createTelegramReplySender({
    botToken: "123456:telegram-token",
    fetch: fetch.call,
  });

  await sender.sendReply({
    ...replyAction,
    inlineKeyboard: {
      rows: [[{ text: "Открыть tAsk", loginUrl: "https://task.example/telegram/connect/token" }]],
    },
  });

  const body: unknown = JSON.parse(fetch.lastInit?.body ?? "null");
  assert.deepEqual(isRecord(body) ? body["reply_markup"] : null, {
    inline_keyboard: [
      [
        {
          text: "Открыть tAsk",
          login_url: { url: "https://task.example/telegram/connect/token" },
        },
      ],
    ],
  });
});

test("createTelegramConfirmationInlineKeyboard validates confirmation identifiers", () => {
  assert.deepEqual(createTelegramConfirmationInlineKeyboard(confirmationRequestId), {
    rows: [
      [
        {
          text: "Подтвердить",
          callbackData: `task:confirmation:${confirmationRequestId}:confirm`,
        },
        {
          text: "Отменить",
          callbackData: `task:confirmation:${confirmationRequestId}:cancel`,
        },
      ],
    ],
  });
  assert.throws(
    () => createTelegramConfirmationInlineKeyboard("not-a-uuid"),
    TelegramReplySenderError,
  );
});

test("TelegramReplySender rejects reply actions without chat ids before calling Telegram", async () => {
  const fetch = new RecordingTelegramBotApiFetch({ ok: true, result: { message_id: 47 } });
  const sender = createTelegramReplySender({
    botToken: "123456:telegram-token",
    fetch: fetch.call,
  });

  await assert.rejects(
    () =>
      sender.sendReply({
        kind: "reply",
        telegramChatId: null,
        replyToMessageId: null,
        text: "Не смог прочитать сообщение Telegram.",
      }),
    TelegramReplySenderError,
  );
  assert.equal(fetch.lastInput, null);
});

test("TelegramReplySender rejects invalid inline keyboard buttons before calling Telegram", async () => {
  const fetch = new RecordingTelegramBotApiFetch({ ok: true, result: { message_id: 49 } });
  const sender = createTelegramReplySender({
    botToken: "123456:telegram-token",
    fetch: fetch.call,
  });

  await assert.rejects(
    () =>
      sender.sendReply({
        ...replyAction,
        inlineKeyboard: {
          rows: [
            [
              {
                text: "Подтвердить",
                callbackData: "",
              },
            ],
          ],
        },
      }),
    TelegramReplySenderError,
  );
  assert.equal(fetch.lastInput, null);
});

test("TelegramReplySender throws typed errors for non-2xx responses", async () => {
  const sender = createTelegramReplySender({
    botToken: "123456:telegram-token",
    fetch: new RecordingTelegramBotApiFetch(
      { ok: false, description: "Unauthorized" },
      { ok: false, status: 401, statusText: "Unauthorized" },
    ).call,
  });

  await assert.rejects(() => sender.sendReply(replyAction), TelegramReplySenderError);
});

test("TelegramReplySender falls back to plain hourglass on rejected custom emoji in a topic", async () => {
  const bodies: unknown[] = [];
  const sender = createTelegramReplySender({
    botToken: "test",
    fetch: async (_url, init) => {
      bodies.push(JSON.parse(init.body));
      return bodies.length === 1
        ? Response.json({ ok: false }, { status: 400 })
        : Response.json({ ok: true, result: { message_id: 45 } });
    },
  });
  const result = await sender.sendReply({
    ...replyAction,
    telegramThreadId: "3",
    progressEmoji: "⏳",
    text: "Думаю…",
  });
  assert.deepEqual(result, { messageId: "45", usedPlainEmoji: true });
  assert.deepEqual(
    bodies,
    ['<tg-emoji emoji-id="5325583469344989152">⏳</tg-emoji> Думаю…', "⏳ Думаю…"].map((text) => ({
      chat_id: replyAction.telegramChatId,
      message_thread_id: 3,
      text,
      parse_mode: "HTML",
      reply_parameters: { message_id: 20, allow_sending_without_reply: true },
    })),
  );
});

test("TelegramReplySender recognizes a retained animated emoji and honors a Telegram flood wait", async () => {
  const methods: string[] = [];
  const sender = createTelegramReplySender({
    botToken: "test",
    fetch: async (url) => {
      methods.push(url);
      return methods.length === 1
        ? Response.json({ ok: false, parameters: { retry_after: 0 } }, { status: 429 })
        : Response.json({
            ok: true,
            result: {
              message_id: 45,
              entities: [{ type: "custom_emoji", custom_emoji_id: "5325583469344989152" }],
            },
          });
    },
  });
  assert.deepEqual(await sender.editReply("45", { ...replyAction, progressEmoji: "⏳" }), {
    messageId: "45",
  });
  assert.equal(methods.length, 2);
  assert(methods.every((url) => url.endsWith("/editMessageText")));
});

test("TelegramReplySender throws typed errors for unsuccessful Telegram responses", async () => {
  const sender = createTelegramReplySender({
    botToken: "123456:telegram-token",
    fetch: new RecordingTelegramBotApiFetch({ ok: false, description: "Bad Request" }).call,
  });

  await assert.rejects(() => sender.sendReply(replyAction), TelegramReplySenderError);
});

test("TelegramReplySender throws typed errors for malformed Telegram responses", async () => {
  const sender = createTelegramReplySender({
    botToken: "123456:telegram-token",
    fetch: new RecordingTelegramBotApiFetch({ ok: true, result: {} }).call,
  });

  await assert.rejects(() => sender.sendReply(replyAction), TelegramReplySenderError);
});

class RecordingTelegramBotApiFetch {
  lastInput: string | null = null;
  lastInit: TelegramBotApiFetchInit | null = null;

  constructor(
    private readonly jsonBody: unknown,
    private readonly response: { ok: boolean; status: number; statusText: string } = {
      ok: true,
      status: 200,
      statusText: "OK",
    },
  ) {}

  readonly call: TelegramBotApiFetch = async (input, init) => {
    this.lastInput = input;
    this.lastInit = init;

    return {
      ...this.response,
      json: async () => this.jsonBody,
    };
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
