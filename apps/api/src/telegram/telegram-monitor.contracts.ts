export type MonitorRuleCommand =
  | { kind: "list" }
  | { kind: "clear" }
  | { kind: "remove"; id: number }
  | { kind: "save"; id: number | null; instruction: string; literal: string | null };

export type MonitorRuleRequest = {
  workspaceId: string;
  userId: string;
  telegramChatId: string;
  telegramThreadId: string | null;
  sourceMessageId: string;
  command: MonitorRuleCommand;
};

export type MonitorMessage = { text: string; attachment: string | null };
export type MonitorContext = {
  instruction: string;
  messages: MonitorMessage[];
  projects: string[];
};
export type MonitorPoll = {
  wakeAgent: boolean;
  batchId: string | null;
  context: MonitorContext | null;
};
export type MonitorBatch = { batchId: string; context: MonitorContext };
export type MonitorDecision = {
  batchId: string;
  reply: string | null;
  messageIndex: number | null;
};
export type MonitorResult = { status: "ignored" | "sent" | "preview" | "stale" };
export type MonitorDestination = { chatId: string; threadId: string | null; messageId: string };
