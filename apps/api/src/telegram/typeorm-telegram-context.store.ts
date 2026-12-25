import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { type DataSource, type EntityManager, In } from "typeorm";
// biome-ignore lint/style/useImportType: Nest constructor injection needs the provider value at runtime.
import { ApiDataSourceProvider } from "../database/database.module.js";
import {
  IntegrationConnectionEntity,
  TelegramChatEntity,
  TelegramChatMessageEntity,
  TelegramIdentityEntity,
  UserEntity,
  WorkspaceIntegrationEntity,
  WorkspaceMemberEntity,
} from "../persistence/entities/index.js";
import type {
  LinkTelegramIdentityInput,
  LinkTelegramIdentityResult,
  ReadTelegramChatHistoryInput,
  ReadTelegramChatHistoryResult,
  RecordTelegramChatMessageInput,
  RecordTelegramChatMessageResult,
  ResolveTelegramContextInput,
  TelegramContextResolution,
  TelegramIdentityLinkStatus,
} from "./telegram.contracts.js";
import type { TelegramContextStore } from "./telegram.store.js";
import { addressesAssistant, telegramAssistantProfile } from "./telegram-assistant-name.js";
import { monitorConfig } from "./telegram-monitor.config.js";
import type {
  MonitorBatch,
  MonitorDecision,
  MonitorDestination,
  MonitorRuleRequest,
  MonitorRuleResult,
} from "./telegram-monitor.contracts.js";
import {
  finishMonitorBatch,
  manageMonitorRules,
  matchingRuleIds,
  takeMonitorContext,
} from "./telegram-monitor.store.js";

@Injectable()
export class TypeOrmTelegramContextStore implements TelegramContextStore {
  private initialization: Promise<DataSource> | null = null;

  constructor(private readonly dataSourceProvider: ApiDataSourceProvider) {}

  async getIdentityLinkStatus(userId: string): Promise<TelegramIdentityLinkStatus | null> {
    const dataSource = await this.getInitializedDataSource();
    const identity = await dataSource.getRepository(TelegramIdentityEntity).findOne({
      where: { userId },
      order: { linkedAt: "ASC" },
    });

    if (identity === null) {
      return null;
    }

    return {
      telegramId: identity.telegramId,
      linkedAt: identity.linkedAt,
      lastSeenAt: identity.lastSeenAt,
    };
  }

  async resolveContext(input: ResolveTelegramContextInput): Promise<TelegramContextResolution> {
    const dataSource = await this.getInitializedDataSource();
    const identity = await dataSource.getRepository(TelegramIdentityEntity).findOneBy({
      telegramId: input.telegramId,
    });

    if (identity === null) {
      return { status: "telegram_user_unlinked" };
    }

    let identityChanged = false;
    if (
      input.telegramUsername !== undefined &&
      identity.telegramUsername !== input.telegramUsername
    ) {
      identity.telegramUsername = input.telegramUsername;
      identityChanged = true;
    }
    if (input.firstName !== undefined && identity.firstName !== input.firstName) {
      identity.firstName = input.firstName;
      identityChanged = true;
    }
    if (input.lastName !== undefined && identity.lastName !== input.lastName) {
      identity.lastName = input.lastName;
      identityChanged = true;
    }
    if (identityChanged) {
      await dataSource.getRepository(TelegramIdentityEntity).save(identity);
    }

    const chat = await dataSource.getRepository(TelegramChatEntity).findOneBy({
      telegramChatId: input.telegramChatId,
    });

    if (chat === null) {
      return {
        status: "telegram_chat_unlinked",
        userId: identity.userId,
      };
    }

    const connections = await dataSource.getRepository(IntegrationConnectionEntity).findBy({
      providerAccountId: input.telegramChatId,
      status: "connected",
    });
    const integration =
      connections.length === 0
        ? null
        : await dataSource.getRepository(WorkspaceIntegrationEntity).findOneBy({
            id: In(connections.map((connection) => connection.workspaceIntegrationId)),
            pluginKey: "telegram",
            status: "connected",
            workspaceId: chat.workspaceId,
          });
    if (integration === null) {
      return {
        status: "telegram_chat_unlinked",
        userId: identity.userId,
      };
    }

    const membership = await dataSource.getRepository(WorkspaceMemberEntity).findOneBy({
      userId: identity.userId,
      workspaceId: chat.workspaceId,
    });

    if (membership === null) {
      return {
        status: "user_not_in_chat_workspace",
        userId: identity.userId,
        workspaceId: chat.workspaceId,
      };
    }

    return {
      status: "resolved",
      userId: identity.userId,
      workspaceId: chat.workspaceId,
      defaultProjectId: chat.defaultProjectId,
    };
  }

  async recordChatMessage(
    input: RecordTelegramChatMessageInput,
  ): Promise<RecordTelegramChatMessageResult> {
    const dataSource = await this.getInitializedDataSource();

    try {
      return await dataSource.transaction(async (entityManager) => {
        const chat = await entityManager.getRepository(TelegramChatEntity).findOne({
          lock: { mode: "pessimistic_read" },
          where: { telegramChatId: input.telegramChatId },
        });
        if (chat === null) return { status: "telegram_chat_unlinked" };
        const passive =
          input.observation &&
          !input.senderIsBot &&
          !input.text.startsWith("/") &&
          monitorConfig()?.workspaceId === chat.workspaceId;
        const profile =
          passive && input.text
            ? await telegramAssistantProfile(entityManager, {
                workspaceId: chat.workspaceId,
                telegramChatId: input.telegramChatId,
                telegramId: input.senderTelegramId,
              })
            : null;
        const addressedByName = addressesAssistant(input.text, profile?.name ?? null);
        // Addressing the assistant works like @mention even if saving history is disabled.
        if (!chat.historyAccessEnabled)
          return {
            status: "history_access_disabled",
            ...(addressedByName ? { addressedByName: true } : {}),
          };

        const attachment = input.observation?.attachment ?? null;
        const rules =
          passive && !addressedByName
            ? await matchingRuleIds(
                entityManager,
                chat.id,
                input.telegramThreadId ?? null,
                input.telegramMessageId,
                input.text,
                attachment,
              )
            : [];
        if (!rules.length && !input.text) return { status: "monitoring_disabled" };
        const messageRepository = entityManager.getRepository(TelegramChatMessageEntity);
        const message = await messageRepository.save(
          messageRepository.create({
            telegramChatId: input.telegramChatId,
            telegramMessageId: input.telegramMessageId,
            telegramThreadId: input.telegramThreadId ?? null,
            replyToTelegramMessageId: input.replyToTelegramMessageId ?? null,
            senderTelegramId: input.senderTelegramId,
            senderDisplayName: input.senderDisplayName,
            senderIsBot: input.senderIsBot,
            text: input.text,
            sentAt:
              input.sentAt === undefined || input.sentAt === null
                ? new Date()
                : new Date(input.sentAt),
          }),
        );
        if (rules.length) {
          await entityManager.query(
            `INSERT INTO telegram_monitor_events(rule_id,message_id,attachment) SELECT unnest($1::int[]), $2,$3 ON CONFLICT DO NOTHING`,
            [rules, message.id, attachment],
          );
        }
        if (addressedByName) return { status: "stored", addressedByName: true };
        if (profile?.owner) return { status: "stored", routeToHermes: true };
        return { status: "stored" };
      });
    } catch (error: unknown) {
      if (isUniqueConstraintViolation(error)) return { status: "duplicate" };
      throw error;
    }
  }

  async monitorTransaction<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    const db = await this.getInitializedDataSource();
    return db.transaction(work);
  }

  async manageMonitorRules(input: MonitorRuleRequest): Promise<MonitorRuleResult> {
    return this.monitorTransaction((manager) => manageMonitorRules(manager, input));
  }
  async takeMonitorContext(workspaceId: string): Promise<MonitorBatch | null> {
    return this.monitorTransaction((manager) => takeMonitorContext(manager, workspaceId));
  }
  async finishMonitorBatch(
    workspaceId: string,
    decision: MonitorDecision,
  ): Promise<MonitorDestination | null> {
    return this.monitorTransaction((manager) => finishMonitorBatch(manager, workspaceId, decision));
  }

  async readChatHistory(
    input: ReadTelegramChatHistoryInput,
  ): Promise<ReadTelegramChatHistoryResult> {
    const dataSource = await this.getInitializedDataSource();
    const chat = await dataSource.getRepository(TelegramChatEntity).findOneBy({
      telegramChatId: input.telegramChatId,
      workspaceId: input.workspaceId,
    });
    if (chat === null) return { status: "telegram_chat_unlinked" };
    if (!chat.historyAccessEnabled) return { status: "history_access_disabled" };

    const query = dataSource
      .getRepository(TelegramChatMessageEntity)
      .createQueryBuilder("message")
      .where('message."telegram_chat_id" = :telegramChatId', {
        telegramChatId: input.telegramChatId,
      });
    query.andWhere("message.text <> ''");
    if (input.telegramThreadId === null) {
      query.andWhere('message."telegram_thread_id" IS NULL');
    } else {
      query.andWhere('message."telegram_thread_id" = :telegramThreadId', {
        telegramThreadId: input.telegramThreadId,
      });
    }
    if (input.beforeTelegramMessageId !== null) {
      query.andWhere('message."telegram_message_id" < :beforeTelegramMessageId', {
        beforeTelegramMessageId: input.beforeTelegramMessageId,
      });
    }
    const messages = await query
      .orderBy('message."telegram_message_id"', "DESC")
      .take(input.limit)
      .getMany();

    return {
      status: "available",
      messages: messages.reverse().map((message) => ({
        telegramMessageId: message.telegramMessageId,
        replyToTelegramMessageId: message.replyToTelegramMessageId,
        senderTelegramId: message.senderTelegramId,
        senderDisplayName: message.senderDisplayName,
        senderIsBot: message.senderIsBot,
        text: message.text,
        sentAt: message.sentAt,
      })),
    };
  }

  async linkIdentity(input: LinkTelegramIdentityInput): Promise<LinkTelegramIdentityResult> {
    const dataSource = await this.getInitializedDataSource();

    return dataSource.transaction(async (entityManager) => {
      const user = await entityManager.getRepository(UserEntity).findOneBy({ id: input.userId });

      if (user === null) {
        return { status: "user_not_found" };
      }

      const identityRepository = entityManager.getRepository(TelegramIdentityEntity);
      const identity = await identityRepository.findOneBy({ telegramId: input.telegramId });
      const now = new Date();

      if (identity !== null) {
        if (identity.userId !== input.userId) {
          return {
            status: "telegram_identity_linked_to_different_user",
            telegramId: input.telegramId,
          };
        }

        if (input.telegramUsername !== undefined) {
          identity.telegramUsername = input.telegramUsername;
        }
        if (input.firstName !== undefined) {
          identity.firstName = input.firstName;
        }
        if (input.lastName !== undefined) {
          identity.lastName = input.lastName;
        }
        identity.lastSeenAt = now;
        await identityRepository.save(identity);

        return {
          status: "linked",
          identity: {
            telegramId: identity.telegramId,
            userId: identity.userId,
          },
        };
      }

      const linkedIdentity = identityRepository.create({
        userId: input.userId,
        telegramId: input.telegramId,
        telegramUsername: input.telegramUsername ?? null,
        firstName: input.firstName ?? null,
        lastName: input.lastName ?? null,
        linkedAt: now,
        lastSeenAt: now,
      });
      let savedIdentity: TelegramIdentityEntity;

      try {
        savedIdentity = await identityRepository.save(linkedIdentity);
      } catch (error) {
        if (!isUniqueConstraintViolation(error)) {
          throw error;
        }

        const conflictingIdentity = await identityRepository.findOneBy({
          telegramId: input.telegramId,
        });

        if (conflictingIdentity === null || conflictingIdentity.userId !== input.userId) {
          return {
            status: "telegram_identity_linked_to_different_user",
            telegramId: input.telegramId,
          };
        }

        conflictingIdentity.lastSeenAt = now;
        savedIdentity = await identityRepository.save(conflictingIdentity);
      }

      return {
        status: "linked",
        identity: {
          telegramId: savedIdentity.telegramId,
          userId: savedIdentity.userId,
        },
      };
    });
  }

  private async getInitializedDataSource(): Promise<DataSource> {
    const dataSource = this.dataSourceProvider.getDataSource();

    if (dataSource === null) {
      throw new ServiceUnavailableException("Database is not configured.");
    }

    if (dataSource.isInitialized) {
      return dataSource;
    }

    this.initialization ??= dataSource.initialize();

    try {
      return await this.initialization;
    } catch (error) {
      this.initialization = null;
      throw error;
    }
  }
}

function isUniqueConstraintViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}
