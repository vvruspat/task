import { setTimeout as delay } from "node:timers/promises";
import type { TelegramInlineKeyboardMarkup, TelegramReplyAction } from "./message-handler.js";
import { formatTelegramMessage } from "./telegram-message-format.js";

export type TelegramBotApiPostHeaders = {
  accept: string;
  "content-type": string;
};

export type TelegramBotApiFetchInit = {
  method: "POST";
  headers: TelegramBotApiPostHeaders;
  body: string;
};

export type TelegramBotApiFetchResponse = {
  ok: boolean;
  status: number;
  statusText: string;
  json(): Promise<unknown>;
};

export type TelegramBotApiFetch = (
  input: string,
  init: TelegramBotApiFetchInit,
) => Promise<TelegramBotApiFetchResponse>;

export type TelegramReplySenderOptions = {
  botToken: string;
  apiBaseUrl?: string;
  fetch?: TelegramBotApiFetch;
};

export type TelegramReplySender = {
  sendTyping?(chatId: string, threadId: string | null): Promise<void>;
  sendReply(action: TelegramReplyAction): Promise<TelegramSendMessageResult>;
  editReply(messageId: string, action: TelegramReplyAction): Promise<TelegramSendMessageResult>;
};

export type TelegramSendMessageResult = {
  messageId: string;
  usedPlainEmoji?: true;
};

type TelegramSendMessageBody = {
  chat_id: string;
  text: string;
  parse_mode: "HTML";
  message_thread_id?: number;
  message_id?: number;
  reply_parameters?: {
    message_id: number;
    allow_sending_without_reply: true;
  };
  reply_markup?: {
    inline_keyboard: TelegramInlineKeyboardButtonBody[][];
  };
};

type TelegramInlineKeyboardButtonBody =
  | { text: string; callback_data: string }
  | { text: string; login_url: { url: string } };

export class TelegramReplySenderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TelegramReplySenderError";
  }
}

export function createTelegramReplySender(
  options: TelegramReplySenderOptions,
): TelegramReplySender {
  const apiBaseUrl = normalizeApiBaseUrl(options.apiBaseUrl ?? "https://api.telegram.org");
  const fetchImplementation: TelegramBotApiFetch =
    options.fetch ??
    ((url, init) => globalThis.fetch(url, { ...init, signal: AbortSignal.timeout(10_000) }));
  const botUrl = `${apiBaseUrl}/bot${options.botToken}`;

  return {
    async sendTyping(chatId, threadId): Promise<void> {
      // A late retry can outlive the actual answer.
      const response = await fetchImplementation(`${botUrl}/sendChatAction`, {
        method: "POST",
        headers: { accept: "application/json", "content-type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          action: "typing",
          ...(threadId === null ? {} : { message_thread_id: readMessageId(threadId) }),
        }),
      });
      if (!response.ok)
        throw new TelegramReplySenderError(`Telegram typing failed with ${response.status}.`);
    },
    async sendReply(action): Promise<TelegramSendMessageResult> {
      return postMessage(
        fetchImplementation,
        botUrl,
        "sendMessage",
        createMessageBody(action),
        action.progressEmoji,
      );
    },
    async editReply(messageId, action): Promise<TelegramSendMessageResult> {
      return postMessage(
        fetchImplementation,
        botUrl,
        "editMessageText",
        createMessageBody(action, messageId),
        action.progressEmoji,
      );
    },
  };
}

async function postMessage(
  fetchImplementation: TelegramBotApiFetch,
  botUrl: string,
  method: "sendMessage" | "editMessageText",
  body: TelegramSendMessageBody,
  progressEmoji?: TelegramReplyAction["progressEmoji"],
): Promise<TelegramSendMessageResult> {
  const post = (text: string): Promise<TelegramBotApiFetchResponse> =>
    postWithFloodWait(fetchImplementation, `${botUrl}/${method}`, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({ ...body, text }),
    });
  let response = await post(
    progressEmoji
      ? `<tg-emoji emoji-id="${hourglassEmojiId}">⏳</tg-emoji> ${body.text}`
      : body.text,
  );
  if (progressEmoji && (response.status === 400 || response.status === 403)) {
    response = await post(`${progressEmoji} ${body.text}`);
  }
  if (!response.ok) {
    throw new TelegramReplySenderError(
      `Telegram ${method} failed with ${response.status} ${response.statusText}.`,
    );
  }
  return readMessageResponse(await response.json(), progressEmoji !== undefined);
}

async function postWithFloodWait(
  fetchImplementation: TelegramBotApiFetch,
  url: string,
  init: TelegramBotApiFetchInit,
): Promise<TelegramBotApiFetchResponse> {
  const response = await fetchImplementation(url, init);
  if (response.status === 429) {
    const error: unknown = await response.json();
    const parameters = isUnknownRecord(error) ? error["parameters"] : null;
    const seconds = isUnknownRecord(parameters) ? parameters["retry_after"] : null;
    if (
      typeof seconds === "number" &&
      Number.isSafeInteger(seconds) &&
      seconds >= 0 &&
      seconds <= 60
    ) {
      await delay(seconds * 1000);
      return fetchImplementation(url, init);
    }
  }

  return response;
}

function createMessageBody(
  action: TelegramReplyAction,
  editMessageId?: string,
): TelegramSendMessageBody {
  if (action.telegramChatId === null) {
    throw new TelegramReplySenderError("Telegram chat id is required to send a reply.");
  }

  const body: TelegramSendMessageBody = {
    chat_id: action.telegramChatId,
    text: formatTelegramMessage(action.text),
    parse_mode: "HTML",
  };
  if (editMessageId !== undefined) {
    body.message_id = readMessageId(editMessageId);
  } else {
    if (action.telegramThreadId !== undefined)
      body.message_thread_id = readMessageId(action.telegramThreadId);
    if (action.replyToMessageId !== null) {
      body.reply_parameters = {
        message_id: readMessageId(action.replyToMessageId),
        allow_sending_without_reply: true,
      };
    }
  }

  if (action.inlineKeyboard !== undefined) {
    const inlineKeyboard = toTelegramInlineKeyboardBody(action.inlineKeyboard);

    if (inlineKeyboard.length > 0) {
      body.reply_markup = {
        inline_keyboard: inlineKeyboard,
      };
    }
  }

  return body;
}

function toTelegramInlineKeyboardBody(
  markup: TelegramInlineKeyboardMarkup,
): TelegramInlineKeyboardButtonBody[][] {
  return markup.rows
    .map((row) => row.map(toTelegramInlineKeyboardButtonBody))
    .filter((row) => row.length > 0);
}

function toTelegramInlineKeyboardButtonBody(
  button: TelegramInlineKeyboardMarkup["rows"][number][number],
): TelegramInlineKeyboardButtonBody {
  const text = readInlineKeyboardButtonText(button.text);
  return "callbackData" in button && button.callbackData !== undefined
    ? { text, callback_data: readInlineKeyboardCallbackData(button.callbackData) }
    : { text, login_url: { url: readInlineKeyboardLoginUrl(button.loginUrl) } };
}

function readInlineKeyboardLoginUrl(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") throw new Error("HTTPS is required.");
    return url.toString();
  } catch {
    throw new TelegramReplySenderError("Telegram inline keyboard login URL is invalid.");
  }
}

function readInlineKeyboardButtonText(value: string): string {
  const trimmedValue = value.trim();

  if (trimmedValue.length === 0 || trimmedValue.length > 64) {
    throw new TelegramReplySenderError("Telegram inline keyboard button text length is invalid.");
  }

  return trimmedValue;
}

function readInlineKeyboardCallbackData(value: string): string {
  const trimmedValue = value.trim();
  const byteLength = Buffer.byteLength(trimmedValue, "utf8");

  if (byteLength < 1 || byteLength > 64) {
    throw new TelegramReplySenderError("Telegram inline keyboard callback data length is invalid.");
  }

  return trimmedValue;
}

export function createTelegramConfirmationInlineKeyboard(
  confirmationRequestId: string,
): TelegramInlineKeyboardMarkup {
  if (!uuidV4Pattern.test(confirmationRequestId)) {
    throw new TelegramReplySenderError("Confirmation request id must be a UUID v4 string.");
  }

  return {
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
  };
}

function readMessageResponse(value: unknown, requestedEmoji: boolean): TelegramSendMessageResult {
  const record = readRecord(value, "Telegram message response");
  const ok = readProperty(record, "ok");

  if (ok !== true) {
    throw new TelegramReplySenderError("Telegram message response was not successful.");
  }

  const result = readRecord(readProperty(record, "result"), "Telegram message result");
  const entities: unknown = result["entities"];
  const hasHourglass =
    requestedEmoji &&
    Array.isArray(entities) &&
    entities.some(
      (entity: unknown) =>
        isUnknownRecord(entity) &&
        entity["type"] === "custom_emoji" &&
        entity["custom_emoji_id"] === hourglassEmojiId,
    );
  return {
    messageId: readTelegramIntegerAsString(result, "message_id"),
    ...(requestedEmoji && !hasHourglass ? { usedPlainEmoji: true } : {}),
  };
}

function normalizeApiBaseUrl(apiBaseUrl: string): string {
  return apiBaseUrl.endsWith("/") ? apiBaseUrl.slice(0, -1) : apiBaseUrl;
}

function readMessageId(value: string): number {
  if (!telegramMessageIdPattern.test(value)) {
    throw new TelegramReplySenderError("Telegram reply message id must be an integer string.");
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new TelegramReplySenderError("Telegram reply message id is outside the safe range.");
  }

  return parsed;
}

function readTelegramIntegerAsString(
  record: Record<string, unknown>,
  propertyName: string,
): string {
  const value = record[propertyName];

  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new TelegramReplySenderError(`${propertyName} must be a safe integer.`);
  }

  return value.toString();
}

function readRecord(value: unknown, label: string): Record<string, unknown> {
  if (!isUnknownRecord(value)) {
    throw new TelegramReplySenderError(`${label} must be an object.`);
  }

  return value;
}

function readProperty(record: Record<string, unknown>, propertyName: string): unknown {
  return record[propertyName];
}

function isUnknownRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const telegramMessageIdPattern = /^[1-9]\d*$/;
// Animated hourglass from https://t.me/addemoji/LoadingEmoji.
const hourglassEmojiId = "5325583469344989152";
const uuidV4Pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
