export type MonitorSchedule = {
  weekdays: number[];
  time: string;
  zone: string;
};
export type MonitorRuleCommand =
  | { kind: "list" }
  | { kind: "clear" }
  | { kind: "remove"; id: number }
  | { kind: "automation"; id: number; enabled: boolean }
  | {
      kind: "save";
      automation?: true;
      schedule?: MonitorSchedule;
      id: number | null;
      instruction: string;
      literal: string | null;
    };

export type MonitorRuleResult = { ok: boolean; message: string };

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
  scheduled?: boolean;
  automation?: boolean;
  wakeAgent: boolean;
  batchId: string | null;
  context: MonitorContext | null;
};
export type MonitorSessionRequest = {
  batchId: string;
  messageIndex: number;
  allowReply?: boolean;
  tools?: string[];
};
export type MonitorTool = { name: string; description: string; mutation: boolean };
export type MonitorSession = { token: string | null; allowReply: boolean; tools: MonitorTool[] };
export type MonitorBatch = {
  scheduled?: boolean;
  automation?: boolean;
  batchId: string;
  context: MonitorContext;
};
export type MonitorDecision = {
  batchId: string;
  reply: string | null;
  messageIndex: number | null;
};
export type MonitorResult = { status: "ignored" | "sent" | "preview" | "stale" };
export type MonitorDestination = {
  chatId: string;
  threadId: string | null;
  messageId: string | null;
};
