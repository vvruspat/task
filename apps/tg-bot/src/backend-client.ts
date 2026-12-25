import { StringDecoder } from "node:string_decoder";
import type { operations } from "@task/api-client";

type ResolveTelegramContextOperation = operations["TelegramController_resolveContext"];
type CreateTelegramAgentRunOperation = operations["AgentController_createTelegramRun"];
type HandleTelegramConfirmationCallbackOperation =
  operations["TelegramController_handleConfirmationCallback"];
type CompleteTelegramChatConnectionOperation =
  operations["TelegramInternalConnectController_complete"];
type CreateTelegramBrowserConnectIntentOperation =
  operations["TelegramInternalConnectController_createBrowserIntent"];
type RecordTelegramChatMessageOperation = operations["TelegramController_recordChatMessage"];

export type ResolveTelegramContextInput =
  ResolveTelegramContextOperation["requestBody"]["content"]["application/json"];
export type TelegramContextResolutionResponse =
  ResolveTelegramContextOperation["responses"]["200"]["content"]["application/json"];
export type CreateTelegramAgentRunInput =
  CreateTelegramAgentRunOperation["requestBody"]["content"]["application/json"];
export type TelegramAgentRunIntakeResponse =
  CreateTelegramAgentRunOperation["responses"]["201"]["content"]["application/json"];
type TelegramAgentRunEvent =
  CreateTelegramAgentRunOperation["responses"]["201"]["content"]["application/x-ndjson"];
export type TelegramConfirmationCallbackInput =
  HandleTelegramConfirmationCallbackOperation["requestBody"]["content"]["application/json"];
export type TelegramConfirmationCallbackResponse =
  HandleTelegramConfirmationCallbackOperation["responses"]["200"]["content"]["application/json"];
export type CompleteTelegramChatConnectionInput =
  CompleteTelegramChatConnectionOperation["requestBody"]["content"]["application/json"];
export type TelegramChatConnectionResponse =
  CompleteTelegramChatConnectionOperation["responses"]["200"]["content"]["application/json"];
export type CreateTelegramBrowserConnectIntentInput =
  CreateTelegramBrowserConnectIntentOperation["requestBody"]["content"]["application/json"];
export type TelegramBrowserConnectIntentResponse =
  CreateTelegramBrowserConnectIntentOperation["responses"]["201"]["content"]["application/json"];
export type RecordTelegramChatMessageInput =
  RecordTelegramChatMessageOperation["requestBody"]["content"]["application/json"];
export type RecordTelegramChatMessageResponse =
  RecordTelegramChatMessageOperation["responses"]["201"]["content"]["application/json"];

export type TelegramBackendFetchInit = {
  method: "POST";
  headers: TelegramBackendPostHeaders;
  body: string;
};

export type TelegramBackendPostHeaders = {
  accept: string;
  "content-type": string;
  "x-task-bot-secret": string;
};

export type TelegramBackendFetchResponse = {
  ok: boolean;
  status: number;
  statusText: string;
  headers?: { get(name: string): string | null };
  body?: AsyncIterable<Uint8Array> | null;
  json(): Promise<unknown>;
};

export type TelegramBackendFetch = (
  input: string,
  init: TelegramBackendFetchInit,
) => Promise<TelegramBackendFetchResponse>;

export type TelegramBackendClientOptions = {
  baseUrl: string;
  botSharedSecret: string;
  fetch?: TelegramBackendFetch;
};

export type ResolveTelegramContextRequest = {
  body: ResolveTelegramContextInput;
};

export type CreateTelegramAgentRunRequest = {
  body: CreateTelegramAgentRunInput;
};

export type HandleTelegramConfirmationCallbackRequest = {
  body: TelegramConfirmationCallbackInput;
};

export type CompleteTelegramChatConnectionRequest = {
  body: CompleteTelegramChatConnectionInput;
};

export type CreateTelegramBrowserConnectIntentRequest = {
  body: CreateTelegramBrowserConnectIntentInput;
};

export type RecordTelegramChatMessageRequest = {
  body: RecordTelegramChatMessageInput;
};

export type TelegramBackendClient = {
  resolveTelegramContext(
    request: ResolveTelegramContextRequest,
  ): Promise<TelegramContextResolutionResponse>;
  createTelegramAgentRun(
    request: CreateTelegramAgentRunRequest,
    onStatus?: (label: string) => void,
  ): Promise<TelegramAgentRunIntakeResponse>;
  handleTelegramConfirmationCallback(
    request: HandleTelegramConfirmationCallbackRequest,
  ): Promise<TelegramConfirmationCallbackResponse>;
  completeTelegramChatConnection(
    request: CompleteTelegramChatConnectionRequest,
  ): Promise<TelegramChatConnectionResponse>;
  createTelegramBrowserConnectIntent(
    request: CreateTelegramBrowserConnectIntentRequest,
  ): Promise<TelegramBrowserConnectIntentResponse>;
  recordTelegramChatMessage(
    request: RecordTelegramChatMessageRequest,
  ): Promise<RecordTelegramChatMessageResponse>;
};

export class TelegramBackendClientError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TelegramBackendClientError";
  }
}

export function createTelegramBackendClient(
  options: TelegramBackendClientOptions,
): TelegramBackendClient {
  const baseUrl = normalizeBaseUrl(options.baseUrl);
  const fetchImplementation = options.fetch ?? globalThis.fetch;

  return {
    resolveTelegramContext(request: ResolveTelegramContextRequest) {
      return postJson(
        fetchImplementation,
        `${baseUrl}/internal/telegram/context/resolve`,
        options.botSharedSecret,
        request.body,
        readTelegramContextResolutionResponse,
      );
    },
    async createTelegramAgentRun(request, onStatus): Promise<TelegramAgentRunIntakeResponse> {
      const response = await postRequest(
        fetchImplementation,
        `${baseUrl}/internal/agent/telegram/runs`,
        options.botSharedSecret,
        request.body,
        onStatus ? "application/x-ndjson, application/json" : "application/json",
      );
      if (response.headers?.get("content-type")?.split(";")[0] === "application/x-ndjson") {
        return readAgentRunStream(response, onStatus);
      }
      return readTelegramAgentRunIntakeResponse(await response.json());
    },
    handleTelegramConfirmationCallback(request: HandleTelegramConfirmationCallbackRequest) {
      return postJson(
        fetchImplementation,
        `${baseUrl}/internal/telegram/confirmations/callback`,
        options.botSharedSecret,
        request.body,
        readTelegramConfirmationCallbackResponse,
      );
    },
    completeTelegramChatConnection(request: CompleteTelegramChatConnectionRequest) {
      return postJson(
        fetchImplementation,
        `${baseUrl}/internal/integrations/telegram/connect`,
        options.botSharedSecret,
        request.body,
        readTelegramChatConnectionResponse,
      );
    },
    createTelegramBrowserConnectIntent(request: CreateTelegramBrowserConnectIntentRequest) {
      return postJson(
        fetchImplementation,
        `${baseUrl}/internal/integrations/telegram/connect-intents`,
        options.botSharedSecret,
        request.body,
        readTelegramBrowserConnectIntentResponse,
      );
    },
    recordTelegramChatMessage(request: RecordTelegramChatMessageRequest) {
      return postJson(
        fetchImplementation,
        `${baseUrl}/internal/telegram/history/messages`,
        options.botSharedSecret,
        request.body,
        readRecordTelegramChatMessageResponse,
      );
    },
  };
}

async function postJson<ResponseBody>(
  fetchImplementation: TelegramBackendFetch,
  url: string,
  botSharedSecret: string,
  body: TelegramBackendRequestBody,
  readResponse: (value: unknown) => ResponseBody,
): Promise<ResponseBody> {
  const response = await postRequest(
    fetchImplementation,
    url,
    botSharedSecret,
    body,
    "application/json",
  );
  return readResponse(await response.json());
}

type TelegramBackendRequestBody =
  | ResolveTelegramContextInput
  | CreateTelegramAgentRunInput
  | TelegramConfirmationCallbackInput
  | CompleteTelegramChatConnectionInput
  | CreateTelegramBrowserConnectIntentInput
  | RecordTelegramChatMessageInput;

async function postRequest(
  fetchImplementation: TelegramBackendFetch,
  url: string,
  botSharedSecret: string,
  body: TelegramBackendRequestBody,
  accept: string,
): Promise<TelegramBackendFetchResponse> {
  const response = await fetchImplementation(url, {
    method: "POST",
    headers: {
      accept,
      "content-type": "application/json",
      "x-task-bot-secret": botSharedSecret,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new TelegramBackendClientError(
      `Backend request failed with ${response.status} ${response.statusText}.`,
    );
  }

  return response;
}

async function readAgentRunStream(
  response: TelegramBackendFetchResponse,
  onStatus?: (label: string) => void,
): Promise<TelegramAgentRunIntakeResponse> {
  if (!response.body) throw new TelegramBackendClientError("Agent response stream is missing.");
  for await (const line of readJsonLines(response.body)) {
    const event = parseAgentRunEvent(line);
    if (event.type === "done") return event.result;
    if (event.type === "error") throw new TelegramBackendClientError("Agent run failed.");
    onStatus?.(event.label);
  }
  throw new TelegramBackendClientError("Agent stream ended before the result.");
}

async function* readJsonLines(body: AsyncIterable<Uint8Array>): AsyncGenerator<string> {
  const decoder = new StringDecoder("utf8");
  let pending = "";
  for await (const chunk of body) {
    const lines = (pending + decoder.write(chunk)).split("\n");
    pending = lines.pop() ?? "";
    for (const line of lines) {
      if (line.trim()) yield line;
    }
  }
  pending += decoder.end();
  if (pending.trim()) yield pending;
}

function parseAgentRunEvent(line: string): TelegramAgentRunEvent {
  let value: unknown;
  try {
    value = JSON.parse(line);
  } catch {
    throw new TelegramBackendClientError("Agent stream contained invalid JSON.");
  }
  const record = readRecord(value, "Agent stream event");
  switch (record["type"]) {
    case "status":
      return { type: "status", label: readString(record, "label") };
    case "done":
      return { type: "done", result: readTelegramAgentRunIntakeResponse(record["result"]) };
    case "error":
      return { type: "error" };
    default:
      throw new TelegramBackendClientError("Unexpected agent stream event.");
  }
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
}

function readTelegramContextResolutionResponse(value: unknown): TelegramContextResolutionResponse {
  const record = readRecord(value, "Telegram context response");
  const status = readResolutionStatus(record, "status");

  if (status === "telegram_user_unlinked") {
    return { status };
  }

  const userId = readString(record, "userId");

  if (status === "telegram_chat_unlinked") {
    return { status, userId };
  }

  const workspaceId = readString(record, "workspaceId");

  if (status === "user_not_in_chat_workspace") {
    return { status, userId, workspaceId };
  }

  return {
    status,
    userId,
    workspaceId,
    defaultProjectId: readOptionalNullableString(record, "defaultProjectId") ?? null,
  };
}

function readTelegramAgentRunIntakeResponse(value: unknown): TelegramAgentRunIntakeResponse {
  const record = readRecord(value, "Telegram agent run intake response");

  return {
    agentRunId: readString(record, "agentRunId"),
    workspaceId: readString(record, "workspaceId"),
    userId: readString(record, "userId"),
    source: readAgentRunSource(record, "source"),
    sourceMessageId: readOptionalNullableString(record, "sourceMessageId") ?? null,
    status: readAgentRunStatus(record, "status"),
    responseText: readString(record, "responseText"),
    pendingConfirmationRequests: readPendingConfirmationRequests(
      record,
      "pendingConfirmationRequests",
    ),
    createdAt: readString(record, "createdAt"),
  };
}

function readTelegramConfirmationCallbackResponse(
  value: unknown,
): TelegramConfirmationCallbackResponse {
  const record = readRecord(value, "Telegram confirmation callback response");

  return {
    confirmationRequestId: readString(record, "confirmationRequestId"),
    action: readConfirmationCallbackAction(record, "action"),
    status: readConfirmationCallbackStatus(record, "status"),
  };
}

function readTelegramChatConnectionResponse(value: unknown): TelegramChatConnectionResponse {
  const record = readRecord(value, "Telegram chat connection response");
  if (record["status"] !== "connected") {
    throw new TelegramBackendClientError("Telegram chat connection status is invalid.");
  }
  return {
    integrationId: readString(record, "integrationId"),
    status: "connected",
    telegramChatId: readString(record, "telegramChatId"),
    workspaceId: readString(record, "workspaceId"),
  };
}

function readTelegramBrowserConnectIntentResponse(
  value: unknown,
): TelegramBrowserConnectIntentResponse {
  const record = readRecord(value, "Telegram browser connect intent response");
  const loginUrl = readString(record, "loginUrl");
  const expiresAt = readString(record, "expiresAt");
  try {
    const parsedUrl = new URL(loginUrl);
    if (parsedUrl.protocol !== "https:") throw new Error("HTTPS is required.");
  } catch {
    throw new TelegramBackendClientError("Telegram browser connect loginUrl is invalid.");
  }
  return { expiresAt, loginUrl };
}

function readRecordTelegramChatMessageResponse(value: unknown): RecordTelegramChatMessageResponse {
  const record = readRecord(value, "Telegram chat message record response");
  const status = record["status"];
  if (
    status !== "stored" &&
    status !== "monitoring_disabled" &&
    status !== "duplicate" &&
    status !== "history_access_disabled" &&
    status !== "telegram_chat_unlinked"
  ) {
    throw new TelegramBackendClientError("Telegram chat message record status is invalid.");
  }
  if (record["routeToHermes"] !== undefined && typeof record["routeToHermes"] !== "boolean") {
    throw new TelegramBackendClientError("Invalid Telegram agent routing flag.");
  }
  const guestReply = record["guestReply"];
  if (guestReply !== undefined && (typeof guestReply !== "string" || guestReply.length > 4000))
    throw new TelegramBackendClientError("Invalid Hermes response.");
  return {
    status,
    ...(typeof guestReply === "string" &&
    (status === "stored" || status === "history_access_disabled")
      ? { guestReply }
      : {}),
    ...(status === "stored" && record["routeToHermes"] === true ? { routeToHermes: true } : {}),
  };
}

function readRecord(value: unknown, label: string): Record<string, unknown> {
  if (!isUnknownRecord(value)) {
    throw new TelegramBackendClientError(`${label} must be an object.`);
  }

  return value;
}

function readPendingConfirmationRequests(
  record: Record<string, unknown>,
  propertyName: string,
): TelegramAgentRunIntakeResponse["pendingConfirmationRequests"] {
  const value = record[propertyName];

  if (!Array.isArray(value)) {
    throw new TelegramBackendClientError(`${propertyName} must be an array.`);
  }

  return value.map((item, index) => {
    const request = readRecord(item, `${propertyName}[${index}]`);

    return {
      id: readString(request, "id"),
      kind: readString(request, "kind"),
      preview: readRecordProperty(request, "preview"),
      expiresAt: readString(request, "expiresAt"),
    };
  });
}

function readRecordProperty(
  record: Record<string, unknown>,
  propertyName: string,
): Record<string, unknown> {
  return readRecord(record[propertyName], propertyName);
}

function isUnknownRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readAgentRunSource(
  record: Record<string, unknown>,
  propertyName: string,
): TelegramAgentRunIntakeResponse["source"] {
  const value = record[propertyName];

  if (value !== "telegram" && value !== "web" && value !== "mini_app") {
    throw new TelegramBackendClientError(`${propertyName} is invalid.`);
  }

  return value;
}

function readAgentRunStatus(
  record: Record<string, unknown>,
  propertyName: string,
): TelegramAgentRunIntakeResponse["status"] {
  const value = record[propertyName];

  if (
    value !== "running" &&
    value !== "waiting_confirmation" &&
    value !== "completed" &&
    value !== "failed"
  ) {
    throw new TelegramBackendClientError(`${propertyName} is invalid.`);
  }

  return value;
}

function readResolutionStatus(
  record: Record<string, unknown>,
  propertyName: string,
): TelegramContextResolutionResponse["status"] {
  const value = record[propertyName];

  if (
    value !== "resolved" &&
    value !== "telegram_user_unlinked" &&
    value !== "telegram_chat_unlinked" &&
    value !== "user_not_in_chat_workspace"
  ) {
    throw new TelegramBackendClientError(`${propertyName} is invalid.`);
  }

  return value;
}

function readConfirmationCallbackAction(
  record: Record<string, unknown>,
  propertyName: string,
): TelegramConfirmationCallbackResponse["action"] {
  const value = record[propertyName];

  if (value !== "confirm" && value !== "cancel") {
    throw new TelegramBackendClientError(`${propertyName} is invalid.`);
  }

  return value;
}

function readConfirmationCallbackStatus(
  record: Record<string, unknown>,
  propertyName: string,
): TelegramConfirmationCallbackResponse["status"] {
  const value = record[propertyName];

  if (value !== "confirmed" && value !== "cancelled") {
    throw new TelegramBackendClientError(`${propertyName} is invalid.`);
  }

  return value;
}

function readString(record: Record<string, unknown>, propertyName: string): string {
  const value = record[propertyName];

  if (typeof value !== "string") {
    throw new TelegramBackendClientError(`${propertyName} must be a string.`);
  }

  return value;
}

function readOptionalNullableString(
  record: Record<string, unknown>,
  propertyName: string,
): string | null | undefined {
  const value = record[propertyName];

  if (value === undefined || value === null) {
    return value;
  }

  if (typeof value !== "string") {
    throw new TelegramBackendClientError(`${propertyName} must be a string or null.`);
  }

  return value;
}
