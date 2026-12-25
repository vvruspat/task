import { randomUUID } from "node:crypto";
import { ConflictException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { requestHermesTurn } from "./hermes-turn.js";
import type {
  LinkTelegramMiniAppIdentityInput,
  ReadTelegramChatHistoryInput,
  ReadTelegramChatHistoryResult,
  RecordTelegramChatMessageInput,
  ResolveTelegramContextInput,
  TelegramContextResolution,
  TelegramIdentityLinkStatus,
  VerifyTelegramMiniAppInitDataInput,
} from "./telegram.contracts.js";
import {
  LinkedTelegramIdentityDto,
  RecordTelegramChatMessageResultDto,
  TelegramContextResolutionDto,
  VerifiedTelegramMiniAppInitDataDto,
} from "./telegram.dto.js";
import type { TelegramContextStore } from "./telegram.store.js";
import type { TelegramMiniAppInitDataVerifier } from "./telegram-mini-app-init-data.verifier.js";
import type { TelegramMonitorDelivery } from "./telegram-monitor.controller.js";

@Injectable()
export class TelegramService {
  constructor(
    private readonly telegramContextStore: TelegramContextStore,
    private readonly miniAppInitDataVerifier: TelegramMiniAppInitDataVerifier,
    private readonly delivery?: TelegramMonitorDelivery,
  ) {}

  async resolveContext(input: ResolveTelegramContextInput): Promise<TelegramContextResolutionDto> {
    const resolution = await this.telegramContextStore.resolveContext(input);

    return new TelegramContextResolutionDto(resolution);
  }

  async recordChatMessage(
    input: RecordTelegramChatMessageInput,
  ): Promise<RecordTelegramChatMessageResultDto> {
    const result = await this.telegramContextStore.recordChatMessage(input);
    if (!result.guest) return new RecordTelegramChatMessageResultDto(result);
    // No tAsk identity, project context, history, attachments or MCP credentials.
    // The database transaction has already committed before asking Hermes.
    const timeoutMs = 115_000;
    try {
      const { reply } = await requestHermesTurn(
        JSON.stringify({
          guest: true,
          nonce: randomUUID(),
          expires: Date.now() + timeoutMs,
          context: {
            text: input.text,
            addressed: input.direct === true,
            assistantName: result.guest.name,
          },
        }),
        timeoutMs,
        () => {
          if (!input.direct)
            void this.delivery?.typing(input.telegramChatId, input.telegramThreadId ?? null);
        },
      );
      return new RecordTelegramChatMessageResultDto({
        status: result.status,
        guestReply: reply ?? "",
      });
    } catch (error) {
      Logger.warn(
        `Hermes guest turn failed (${error instanceof Error ? error.name : "unknown"})`,
        TelegramService.name,
      );
      return new RecordTelegramChatMessageResultDto({
        status: result.status,
        guestReply: input.direct ? "Не удалось ответить. Попробуй ещё раз чуть позже." : "",
      });
    }
  }

  async readChatHistory(
    input: ReadTelegramChatHistoryInput,
  ): Promise<ReadTelegramChatHistoryResult> {
    return this.telegramContextStore.readChatHistory(input);
  }

  verifyMiniAppInitData(
    input: VerifyTelegramMiniAppInitDataInput,
  ): VerifiedTelegramMiniAppInitDataDto {
    return new VerifiedTelegramMiniAppInitDataDto(this.miniAppInitDataVerifier.verify(input));
  }

  async getMiniAppIdentityLinkStatus(userId: string): Promise<TelegramIdentityLinkStatus | null> {
    return this.telegramContextStore.getIdentityLinkStatus(userId);
  }

  async linkMiniAppIdentity(
    input: LinkTelegramMiniAppIdentityInput,
  ): Promise<LinkedTelegramIdentityDto> {
    const verifiedIdentity = this.miniAppInitDataVerifier.verify(input);
    const result = await this.telegramContextStore.linkIdentity({
      userId: input.userId,
      telegramId: verifiedIdentity.telegramId,
      telegramUsername: verifiedIdentity.telegramUsername,
      firstName: verifiedIdentity.firstName,
      lastName: verifiedIdentity.lastName,
    });

    if (result.status === "user_not_found") {
      throw new NotFoundException("Current user was not found.");
    }

    if (result.status === "telegram_identity_linked_to_different_user") {
      throw new ConflictException("Telegram identity is already linked to another user.");
    }

    return new LinkedTelegramIdentityDto(result.identity);
  }
}

export type { ResolveTelegramContextInput, TelegramContextResolution };
