export type ResolveTelegramContextInput = {
  telegramId: string;
  telegramChatId: string;
  telegramUsername?: string | null;
  firstName?: string | null;
  lastName?: string | null;
};

export type VerifyTelegramMiniAppInitDataInput = {
  initData: string;
};

export type VerifiedTelegramMiniAppInitData = {
  telegramId: string;
  authDate: string;
  telegramUsername: string | null;
  firstName: string | null;
  lastName: string | null;
};

export type LinkTelegramMiniAppIdentityInput = {
  userId: string;
  initData: string;
};

export type LinkTelegramIdentityInput = {
  userId: string;
  telegramId: string;
  telegramUsername?: string | null;
  firstName?: string | null;
  lastName?: string | null;
};

export type LinkedTelegramIdentity = {
  telegramId: string;
  userId: string;
};

export type TelegramIdentityLinkStatus = {
  telegramId: string;
  linkedAt: Date;
  lastSeenAt: Date | null;
};

export type LinkTelegramIdentityResult =
  | {
      status: "linked";
      identity: LinkedTelegramIdentity;
    }
  | {
      status: "user_not_found";
    }
  | {
      status: "telegram_identity_linked_to_different_user";
      telegramId: string;
    };

export type TelegramConfirmationCallbackAction = "confirm" | "cancel";

export type TelegramConfirmationCallbackInput = {
  telegramId: string;
  telegramChatId: string;
  confirmationRequestId: string;
  action: TelegramConfirmationCallbackAction;
};

export type TelegramConfirmationCallbackResult = {
  confirmationRequestId: string;
  action: TelegramConfirmationCallbackAction;
  status: "confirmed" | "cancelled";
};

export type TelegramObservation = { attachment: string | null };
export type RecordTelegramChatMessageInput = {
  observation?: TelegramObservation;
  direct?: boolean;
  telegramChatId: string;
  telegramMessageId: string;
  telegramThreadId?: string | null;
  replyToTelegramMessageId?: string | null;
  senderTelegramId: string;
  senderDisplayName: string;
  senderIsBot: boolean;
  text: string;
  sentAt?: string | null;
};

export type TelegramAssistantProfile = {
  name: string | null;
  owner: boolean;
  member: boolean;
};

export type TelegramAssistantActor = {
  workspaceId: string;
  telegramChatId: string;
  telegramId: string;
};

export type SetTelegramAssistantName = TelegramAssistantActor & {
  userId: string;
  name: string;
};

export type RecordTelegramChatMessageResult = {
  guestReply?: string;
  guest?: { name: string | null };
  routeToHermes?: boolean;
  status:
    | "stored"
    | "monitoring_disabled"
    | "duplicate"
    | "history_access_disabled"
    | "telegram_chat_unlinked";
};

export type ReadTelegramChatHistoryInput = {
  workspaceId: string;
  telegramChatId: string;
  telegramThreadId: string | null;
  beforeTelegramMessageId: string | null;
  limit: number;
};

export type TelegramChatHistoryMessage = {
  telegramMessageId: string;
  replyToTelegramMessageId: string | null;
  senderTelegramId: string;
  senderDisplayName: string;
  senderIsBot: boolean;
  text: string;
  sentAt: Date;
};

export type ReadTelegramChatHistoryResult =
  | {
      status: "available";
      messages: TelegramChatHistoryMessage[];
    }
  | {
      status: "history_access_disabled";
    }
  | {
      status: "telegram_chat_unlinked";
    };

export type TelegramContextResolution =
  | {
      status: "resolved";
      userId: string;
      workspaceId: string;
      defaultProjectId: string | null;
    }
  | {
      status: "telegram_user_unlinked";
    }
  | {
      status: "telegram_chat_unlinked";
      userId: string;
    }
  | {
      status: "user_not_in_chat_workspace";
      userId: string;
      workspaceId: string;
    };
