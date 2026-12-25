import assert from "node:assert/strict";
import test from "node:test";
import { parseApiConfig } from "./config.js";
import { createApiDataSource, createTypeOrmDataSourceOptions } from "./data-source.js";
import {
  ActivityEventEntity,
  AgentChatEntity,
  AgentChatMessageEntity,
  AgentRunEntity,
  AgentToolCallEntity,
  AttachmentEntity,
  AuthSessionEntity,
  CommentEntity,
  ConfirmationRequestEntity,
  IntegrationConnectionEntity,
  IntegrationEventDeliveryEntity,
  IntegrationExternalResourceEntity,
  IntegrationMcpToolCallEntity,
  IntegrationOAuthStateEntity,
  IntegrationOutboxEventEntity,
  IntegrationResourceLinkEntity,
  IntegrationResourceReferenceEntity,
  IntegrationSecretEntity,
  IntegrationSubscriptionEntity,
  IntegrationWebhookReceiptEntity,
  InviteEntity,
  NotificationReadStateEntity,
  PasswordCredentialEntity,
  ProjectEntity,
  SavedViewEntity,
  StatusEntity,
  TaskEntity,
  TaskSkillEntity,
  TaskSkillVersionEntity,
  TaskSubscriptionEntity,
  TelegramChatEntity,
  TelegramChatMessageEntity,
  TelegramConnectIntentEntity,
  TelegramIdentityEntity,
  UserEntity,
  WorkspaceEntity,
  WorkspaceIntegrationEntity,
  WorkspaceMemberEntity,
} from "./persistence/entities/index.js";
import { CreateCorePersistenceTables1783296000000 } from "./persistence/migrations/1783296000000-create-core-persistence-tables.js";
import { CreateProjectsTable1783296060000 } from "./persistence/migrations/1783296060000-create-projects-table.js";
import { CreateTasksTable1783296120000 } from "./persistence/migrations/1783296120000-create-tasks-table.js";
import { CreateTaskSkillsTables1783296180000 } from "./persistence/migrations/1783296180000-create-task-skills-tables.js";
import { CreateCommentsTable1783296240000 } from "./persistence/migrations/1783296240000-create-comments-table.js";
import { CreateAttachmentsTable1783296300000 } from "./persistence/migrations/1783296300000-create-attachments-table.js";
import { CreateActivityEventsTable1783296360000 } from "./persistence/migrations/1783296360000-create-activity-events-table.js";
import { CreateAgentRunTables1783296420000 } from "./persistence/migrations/1783296420000-create-agent-run-tables.js";
import { CreateConfirmationRequestsTable1783296480000 } from "./persistence/migrations/1783296480000-create-confirmation-requests-table.js";
import { CreateTelegramTables1783296540000 } from "./persistence/migrations/1783296540000-create-telegram-tables.js";
import { CreateInvitesTable1783296600000 } from "./persistence/migrations/1783296600000-create-invites-table.js";
import { AddAgentRunSourceThreadId1783296660000 } from "./persistence/migrations/1783296660000-add-agent-run-source-thread-id.js";
import { CreateSavedViewsTable1783296720000 } from "./persistence/migrations/1783296720000-create-saved-views-table.js";
import { AddProjectIssueIdentifiers1783296780000 } from "./persistence/migrations/1783296780000-add-project-issue-identifiers.js";
import { AddWorkspaceScopedSlugs1783296840000 } from "./persistence/migrations/1783296840000-add-workspace-scoped-slugs.js";
import { MakeStatusesProjectScoped1783296900000 } from "./persistence/migrations/1783296900000-make-statuses-project-scoped.js";
import { AddWorkspaceDescription1783296960000 } from "./persistence/migrations/1783296960000-add-workspace-description.js";
import { AddMatrixSavedViewLayout1783297020000 } from "./persistence/migrations/1783297020000-add-matrix-saved-view-layout.js";
import { AddCommentRepliesAndMentions1783297080000 } from "./persistence/migrations/1783297080000-add-comment-replies-and-mentions.js";
import { RepairCommentTimestamps1783297140000 } from "./persistence/migrations/1783297140000-repair-comment-timestamps.js";
import { AddCommentAgentRun1783297200000 } from "./persistence/migrations/1783297200000-add-comment-agent-run.js";
import { AddTaskNotifications1783297260000 } from "./persistence/migrations/1783297260000-add-task-notifications.js";
import { AddDefaultMyIssuesView1783297320000 } from "./persistence/migrations/1783297320000-add-default-my-issues-view.js";
import { CreateAgentChats1783297380000 } from "./persistence/migrations/1783297380000-create-agent-chats.js";
import { RefreshDefaultProjectStatuses1783297440000 } from "./persistence/migrations/1783297440000-refresh-default-project-statuses.js";
import { RequireTaskStatuses1783297500000 } from "./persistence/migrations/1783297500000-require-task-statuses.js";
import { EnforceRequiredWorkflowStatuses1783297560000 } from "./persistence/migrations/1783297560000-enforce-required-workflow-statuses.js";
import { LightenBacklogStatusColor1783297620000 } from "./persistence/migrations/1783297620000-lighten-backlog-status-color.js";
import { AddEmailPasswordAuth1783297680000 } from "./persistence/migrations/1783297680000-add-email-password-auth.js";
import { AddUserLocale1783297740000 } from "./persistence/migrations/1783297740000-add-user-locale.js";
import { AddEmailInvitations1783297800000 } from "./persistence/migrations/1783297800000-add-email-invitations.js";
import { AddSavedViewVisibility1783297860000 } from "./persistence/migrations/1783297860000-add-saved-view-visibility.js";
import { CreateWorkspaceIntegrationsTable1783297920000 } from "./persistence/migrations/1783297920000-create-workspace-integrations-table.js";
import { CreateIntegrationEventOutbox1783297980000 } from "./persistence/migrations/1783297980000-create-integration-event-outbox.js";
import { CreateIntegrationConnections1783298040000 } from "./persistence/migrations/1783298040000-create-integration-connections.js";
import { CreateIntegrationResources1783298100000 } from "./persistence/migrations/1783298100000-create-integration-resources.js";
import { CreateIntegrationWebhookReceipts1783298160000 } from "./persistence/migrations/1783298160000-create-integration-webhook-receipts.js";
import { CreateIntegrationMcpToolCalls1783298220000 } from "./persistence/migrations/1783298220000-create-integration-mcp-tool-calls.js";
import { AddIntegrationHealthIndexes1783298280000 } from "./persistence/migrations/1783298280000-add-integration-health-indexes.js";
import { AllowMultipleIntegrationConnections1783298340000 } from "./persistence/migrations/1783298340000-allow-multiple-integration-connections.js";
import { AddTelegramChatHistoryAccess1783298400000 } from "./persistence/migrations/1783298400000-add-telegram-chat-history-access.js";
import { CreateTelegramChatMessages1783298460000 } from "./persistence/migrations/1783298460000-create-telegram-chat-messages.js";
import { CreateTelegramConnectIntents1783298520000 } from "./persistence/migrations/1783298520000-create-telegram-connect-intents.js";
import { AddProjectIntegrationResourceLinks1783298580000 } from "./persistence/migrations/1783298580000-add-project-integration-resource-links.js";
import { AddTaskComponent1783298640000 } from "./persistence/migrations/1783298640000-add-task-component.js";
import { AddProjectDepartures1783298700000 } from "./persistence/migrations/1783298700000-add-project-departures.js";
import { AddSavedViewDefaults1783298760000 } from "./persistence/migrations/1783298760000-add-saved-view-defaults.js";
import { CreateTelegramMonitors1783298820000 } from "./persistence/migrations/1783298820000-create-telegram-monitors.js";
import { CreateTelegramMonitorRules1783298880000 } from "./persistence/migrations/1783298880000-create-telegram-monitor-rules.js";
import { EnableMonitorMcp1783298940000 } from "./persistence/migrations/1783298940000-enable-monitor-mcp.js";
import { ScheduleMonitorPosts1783299000000 } from "./persistence/migrations/1783299000000-schedule-monitor-posts.js";
import { TelegramAssistantNames1783299060000 } from "./persistence/migrations/1783299060000-telegram-assistant-names.js";

const databaseUrl = "postgresql://task_user:task_password@localhost:5432/task_db";

test("createTypeOrmDataSourceOptions builds a PostgreSQL shell without schema sync", () => {
  const config = parseApiConfig({ DATABASE_URL: databaseUrl });

  assert.notEqual(config.database, null);

  if (config.database === null) {
    throw new Error("Expected parsed database config.");
  }

  const options = createTypeOrmDataSourceOptions(config.database);

  assert.equal(options.type, "postgres");
  assert.equal(options.url, databaseUrl);
  assert.equal(options.synchronize, false);
  assert.equal(options.migrationsRun, false);
  assert.deepEqual(options.entities, [
    WorkspaceEntity,
    UserEntity,
    PasswordCredentialEntity,
    AuthSessionEntity,
    WorkspaceMemberEntity,
    WorkspaceIntegrationEntity,
    IntegrationOutboxEventEntity,
    IntegrationEventDeliveryEntity,
    IntegrationConnectionEntity,
    IntegrationOAuthStateEntity,
    IntegrationSecretEntity,
    IntegrationExternalResourceEntity,
    IntegrationMcpToolCallEntity,
    IntegrationResourceLinkEntity,
    IntegrationResourceReferenceEntity,
    IntegrationSubscriptionEntity,
    IntegrationWebhookReceiptEntity,
    ProjectEntity,
    SavedViewEntity,
    StatusEntity,
    TaskEntity,
    TaskSkillEntity,
    TaskSkillVersionEntity,
    CommentEntity,
    AttachmentEntity,
    ActivityEventEntity,
    AgentChatEntity,
    AgentChatMessageEntity,
    AgentRunEntity,
    AgentToolCallEntity,
    ConfirmationRequestEntity,
    TelegramIdentityEntity,
    TelegramChatEntity,
    TelegramChatMessageEntity,
    TelegramConnectIntentEntity,
    InviteEntity,
    TaskSubscriptionEntity,
    NotificationReadStateEntity,
  ]);
  assert.deepEqual(options.migrations, [
    CreateCorePersistenceTables1783296000000,
    CreateProjectsTable1783296060000,
    CreateTasksTable1783296120000,
    CreateTaskSkillsTables1783296180000,
    CreateCommentsTable1783296240000,
    CreateAttachmentsTable1783296300000,
    CreateActivityEventsTable1783296360000,
    CreateAgentRunTables1783296420000,
    CreateConfirmationRequestsTable1783296480000,
    CreateTelegramTables1783296540000,
    CreateInvitesTable1783296600000,
    AddAgentRunSourceThreadId1783296660000,
    CreateSavedViewsTable1783296720000,
    AddProjectIssueIdentifiers1783296780000,
    AddWorkspaceScopedSlugs1783296840000,
    MakeStatusesProjectScoped1783296900000,
    AddWorkspaceDescription1783296960000,
    AddMatrixSavedViewLayout1783297020000,
    AddCommentRepliesAndMentions1783297080000,
    RepairCommentTimestamps1783297140000,
    AddCommentAgentRun1783297200000,
    AddTaskNotifications1783297260000,
    AddDefaultMyIssuesView1783297320000,
    CreateAgentChats1783297380000,
    RefreshDefaultProjectStatuses1783297440000,
    RequireTaskStatuses1783297500000,
    EnforceRequiredWorkflowStatuses1783297560000,
    LightenBacklogStatusColor1783297620000,
    AddEmailPasswordAuth1783297680000,
    AddUserLocale1783297740000,
    AddEmailInvitations1783297800000,
    AddSavedViewVisibility1783297860000,
    CreateWorkspaceIntegrationsTable1783297920000,
    CreateIntegrationEventOutbox1783297980000,
    CreateIntegrationConnections1783298040000,
    CreateIntegrationResources1783298100000,
    CreateIntegrationWebhookReceipts1783298160000,
    CreateIntegrationMcpToolCalls1783298220000,
    AddIntegrationHealthIndexes1783298280000,
    AllowMultipleIntegrationConnections1783298340000,
    AddTelegramChatHistoryAccess1783298400000,
    CreateTelegramChatMessages1783298460000,
    CreateTelegramConnectIntents1783298520000,
    AddProjectIntegrationResourceLinks1783298580000,
    AddTaskComponent1783298640000,
    AddProjectDepartures1783298700000,
    AddSavedViewDefaults1783298760000,
    CreateTelegramMonitors1783298820000,
    CreateTelegramMonitorRules1783298880000,
    EnableMonitorMcp1783298940000,
    ScheduleMonitorPosts1783299000000,
    TelegramAssistantNames1783299060000,
  ]);
});

test("createApiDataSource constructs but does not initialize a DataSource", () => {
  const config = parseApiConfig({ DATABASE_URL: databaseUrl });

  assert.notEqual(config.database, null);

  if (config.database === null) {
    throw new Error("Expected parsed database config.");
  }

  const dataSource = createApiDataSource(config.database);

  assert.equal(dataSource.isInitialized, false);
  assert.equal(dataSource.options.type, "postgres");
});
