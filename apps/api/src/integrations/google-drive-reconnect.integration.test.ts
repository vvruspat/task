import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import type { DataSource } from "typeorm";
import { LocalAttachmentUploadStore } from "../attachments/local-attachment-upload.store.js";
import { TypeOrmTaskAttachmentsStore } from "../attachments/typeorm-task-attachments.store.js";
import { UploadDeletionWorker } from "../attachments/upload-deletion.worker.js";
import { createApiDataSource } from "../data-source.js";
import { ApiDataSourceProvider } from "../database/database.module.js";
import {
  AttachmentEntity,
  IntegrationConnectionEntity,
  IntegrationEventDeliveryEntity,
  IntegrationExternalResourceEntity,
  IntegrationOutboxEventEntity,
  IntegrationResourceLinkEntity,
  StatusEntity,
  TaskEntity,
  UserEntity,
  WorkspaceEntity,
  WorkspaceIntegrationEntity,
  WorkspaceMemberEntity,
} from "../persistence/entities/index.js";
import { TypeOrmProjectReadStore } from "../projects/typeorm-project-read.store.js";
import { DatabaseIntegrationSecretProvider } from "./database-integration-secret.provider.js";
import { GoogleDriveClient } from "./google-drive.client.js";
import { GoogleDriveAccessService } from "./google-drive-access.service.js";
import { GoogleDriveChangesClient } from "./google-drive-changes.client.js";
import { GoogleDriveFolderAssignmentService } from "./google-drive-folder-assignment.service.js";
import { GoogleDriveOAuthClient, GoogleDriveOAuthError } from "./google-drive-oauth.client.js";
import { GoogleDriveOAuthService } from "./google-drive-oauth.service.js";
import { IntegrationOutboxPublisher } from "./integration-outbox.publisher.js";
import { IntegrationsConfigProvider, parseIntegrationsConfig } from "./integrations.config.js";
import { googleDriveOAuthScopes } from "./plugins/google-drive.integration-plugin.js";
import { TypeOrmGoogleDriveChangeStore } from "./typeorm-google-drive-change.store.js";

const databaseUrl = process.env["GOOGLE_DRIVE_TEST_DATABASE_URL"];

type Fixture = {
  access: GoogleDriveAccessService;
  connection: IntegrationConnectionEntity;
  integration: WorkspaceIntegrationEntity;
  oauth: GoogleDriveOAuthClient;
  service: GoogleDriveOAuthService;
  userId: string;
  workspaceId: string;
};

test("Google Drive reconnect preserves resources and recovers exports in PostgreSQL", {
  skip: databaseUrl === undefined,
}, async (context) => {
  if (databaseUrl === undefined) throw new Error("A dedicated test database is required.");
  const dataSource = createApiDataSource({ url: databaseUrl });
  await dataSource.initialize();
  context.after(async () => {
    await dataSource.destroy();
  });
  await dataSource.runMigrations();

  await context.test(
    "refresh reads the assigned folder and project deletion removes only tAsk content",
    async (t) => {
      const { workspaceId, userId, connection, access, oauth } = await createFixture(t, dataSource);
      const provider = new ApiDataSourceProvider();
      t.mock.method(provider, "getDataSource", () => dataSource);
      const projects = new TypeOrmProjectReadStore(provider);
      await dataSource
        .getRepository(WorkspaceMemberEntity)
        .update({ workspaceId, userId }, { role: "member" });
      const created = await projects.createForWorkspace(workspaceId, userId, { title: "Descent" });
      assert.equal(created.status, "created");
      const projectId = created.project.id;
      const member = await dataSource.getRepository(UserEntity).save(new UserEntity());
      await dataSource
        .getRepository(WorkspaceMemberEntity)
        .insert({ workspaceId, userId: member.id, role: "admin" });
      assert.equal(
        (await projects.deleteForWorkspace(workspaceId, projectId, member.id)).status,
        "forbidden",
      );
      assert.equal(await projects.setParticipation(workspaceId, projectId, userId, false), "owner");
      assert.equal(
        await projects.setParticipation(workspaceId, projectId, randomUUID(), false),
        null,
      );
      await Promise.all(
        [1, 2].map(() => projects.setParticipation(workspaceId, projectId, member.id, false)),
      );
      assert.equal(
        (await projects.getForWorkspace(workspaceId, projectId, member.id))?.leftByCurrentUser,
        true,
      );
      assert.equal(
        (await projects.getForWorkspace(workspaceId, projectId, userId))?.leftByCurrentUser,
        false,
      );
      await projects.setParticipation(workspaceId, projectId, member.id, true);
      assert.equal(
        (await projects.listActiveForWorkspace(workspaceId, member.id))?.[0]?.leftByCurrentUser,
        false,
      );

      const status = await dataSource.getRepository(StatusEntity).findOneByOrFail({ projectId });
      const task = await dataSource.getRepository(TaskEntity).save(
        dataSource.getRepository(TaskEntity).create({
          workspaceId,
          projectId,
          title: "Mastering",
          statusId: status.id,
          createdByUserId: userId,
          number: 1,
        }),
      );
      const directory = await mkdtemp(join(tmpdir(), "task-project-uploads-"));
      t.after(() => rm(directory, { recursive: true, force: true }));
      const uploads = new LocalAttachmentUploadStore({ storageRoot: directory });
      const stored = await uploads.store({
        workspaceId,
        taskId: task.id,
        bytes: Buffer.from("audio"),
      });
      const attachments = dataSource.getRepository(AttachmentEntity);
      const exported = await attachments.save(
        attachments.create({
          workspaceId,
          targetId: task.id,
          kind: "file",
          title: "Descent.wav",
          storageKey: stored.storageKey,
          createdByUserId: userId,
        }),
      );
      const local = await attachments.save(
        attachments.create({
          workspaceId,
          targetId: task.id,
          kind: "link",
          title: "Local reference",
          url: "https://example.com",
          createdByUserId: userId,
        }),
      );
      const resources = dataSource.getRepository(IntegrationExternalResourceEntity);
      const folder = await resources.save(
        resources.create({
          connectionId: connection.id,
          resourceKind: "google-drive.folder",
          name: "Mastering",
          providerResourceId: "folder",
        }),
      );
      const copy = await resources.save(
        resources.create({
          connectionId: connection.id,
          resourceKind: "google-drive.file",
          name: "Descent.wav",
          providerResourceId: "export",
          parentProviderResourceId: "folder",
          metadata: { provisioningState: "ready" },
        }),
      );
      const links = dataSource.getRepository(IntegrationResourceLinkEntity);
      await links.save([
        links.create({
          targetType: "task",
          targetId: task.id,
          relation: "managed_container",
          externalResourceId: folder.id,
        }),
        links.create({
          targetType: "attachment",
          targetId: exported.id,
          relation: "export",
          externalResourceId: copy.id,
        }),
      ]);
      t.mock.method(oauth, "refreshAccessToken", async () => ({
        accessToken: "test",
        expiresInSeconds: 1000,
        scopes: [...googleDriveOAuthScopes],
      }));
      let empty = false;
      const client = new GoogleDriveClient();
      const pages: Array<string | null> = [];
      t.mock.method(
        client,
        "listFolderFiles",
        async (_token: string, id: string, page: string | null) => {
          assert.equal(id, "folder");
          pages.push(page);
          const files =
            empty || page === null
              ? []
              : [
                  {
                    id: "export",
                    name: "Current.wav",
                    mimeType: "audio/wav",
                    modifiedAt: null,
                    appProperties: {},
                    parentId: id,
                    version: "2",
                    webViewLink: null,
                  },
                ];
          return { nextPageToken: empty || page !== null ? null : "next", files };
        },
      );
      const folders = new GoogleDriveFolderAssignmentService(
        provider,
        access,
        client,
        new GoogleDriveChangesClient(),
        new TypeOrmGoogleDriveChangeStore(provider),
        new IntegrationOutboxPublisher(provider),
      );
      const store = new TypeOrmTaskAttachmentsStore(provider, folders);
      assert.equal(await store.listForTask(workspaceId, projectId, task.id, randomUUID()), null);
      assert.deepEqual(pages, []);
      const before = await store.listForTask(workspaceId, projectId, task.id, member.id);
      assert.deepEqual(before?.map((row) => row.title).sort(), ["Current.wav", "Local reference"]);
      assert.deepEqual(pages, [null, "next"]);
      empty = true;
      const after = await store.listForTask(workspaceId, projectId, task.id, member.id);
      assert.deepEqual(
        after?.map((row) => row.id),
        [local.id],
      );

      assert.equal(
        (await projects.deleteForWorkspace(workspaceId, projectId, userId)).status,
        "deleted",
      );
      assert.equal(await store.listForTask(workspaceId, projectId, task.id, member.id), null);
      assert.equal(await links.countBy({ targetId: exported.id }), 0);
      assert.equal(await links.countBy({ targetId: task.id }), 0);
      assert.equal(await attachments.countBy({ targetId: task.id }), 0);
      assert.equal(await resources.countBy({ id: copy.id }), 0);
      assert.equal(await resources.countBy({ id: folder.id }), 0);
      await new UploadDeletionWorker(provider, uploads).runOnce();
      await assert.rejects(readFile(join(directory, stored.storageKey)), { code: "ENOENT" });
    },
  );

  await context.test(
    "connected owners can reauthorize without interrupting the current connection",
    async (t) => {
      const fixture = await createFixture(t, dataSource);
      const started = await fixture.service.start(
        fixture.workspaceId,
        fixture.integration.id,
        fixture.userId,
      );
      assert.equal(new URL(started.authorizationUrl).searchParams.get("access_type"), "offline");
      const current = await dataSource
        .getRepository(WorkspaceIntegrationEntity)
        .findOneByOrFail({ id: fixture.integration.id });
      assert.equal(current.status, "connected");
      const stranger = await dataSource.getRepository(UserEntity).save(new UserEntity());
      await assert.rejects(
        fixture.service.start(fixture.workspaceId, fixture.integration.id, stranger.id),
        /cannot manage/u,
      );
    },
  );

  await context.test("revoked refresh grants set actionable connection errors", async (t) => {
    const fixture = await createFixture(t, dataSource);
    t.mock.method(fixture.oauth, "refreshAccessToken", async () => {
      throw new GoogleDriveOAuthError("revoked", true);
    });
    await assert.rejects(
      fixture.access.getAccessGrant(fixture.workspaceId, fixture.integration.id),
      /Reconnect Google Drive/u,
    );
    assert.equal(
      (
        await dataSource
          .getRepository(WorkspaceIntegrationEntity)
          .findOneByOrFail({ id: fixture.integration.id })
      ).status,
      "error",
    );
    assert.equal(
      (
        await dataSource
          .getRepository(IntegrationConnectionEntity)
          .findOneByOrFail({ id: fixture.connection.id })
      ).status,
      "error",
    );
  });

  await context.test(
    "transient Google failures keep the connection available for retry",
    async (t) => {
      const fixture = await createFixture(t, dataSource);
      t.mock.method(fixture.oauth, "refreshAccessToken", async () => {
        throw new GoogleDriveOAuthError("temporarily unavailable");
      });
      await assert.rejects(
        fixture.access.getAccessGrant(fixture.workspaceId, fixture.integration.id),
        /could not be refreshed/u,
      );
      assert.equal(
        (
          await dataSource
            .getRepository(WorkspaceIntegrationEntity)
            .findOneByOrFail({ id: fixture.integration.id })
        ).status,
        "connected",
      );
    },
  );

  await context.test(
    "an old refresh failure cannot invalidate replacement credentials",
    async (t) => {
      const fixture = await createFixture(t, dataSource);
      t.mock.method(fixture.oauth, "refreshAccessToken", async () => {
        await dataSource
          .getRepository(IntegrationConnectionEntity)
          .update(fixture.connection.id, { secretReference: "replacement-credentials" });
        throw new GoogleDriveOAuthError("old revoked grant", true);
      });
      await assert.rejects(
        fixture.access.getAccessGrant(fixture.workspaceId, fixture.integration.id),
      );
      assert.equal(
        (
          await dataSource
            .getRepository(WorkspaceIntegrationEntity)
            .findOneByOrFail({ id: fixture.integration.id })
        ).status,
        "connected",
      );
      assert.equal(
        (
          await dataSource
            .getRepository(IntegrationConnectionEntity)
            .findOneByOrFail({ id: fixture.connection.id })
        ).status,
        "connected",
      );
    },
  );

  await context.test(
    "reauthorization retries failed access and missed attachments, preserving completed and unrelated work",
    async (t) => {
      const fixture = await createFixture(t, dataSource);
      const other = await createFixture(t, dataSource);
      const blocked = await createDelivery(
        dataSource,
        fixture,
        "dead",
        "GoogleDriveAccessError: Google Drive credentials could not be refreshed.",
      );
      const completed = await createDelivery(dataSource, fixture, "succeeded", null);
      const unrelated = await createDelivery(
        dataSource,
        fixture,
        "dead",
        "AttachmentContentUnavailableError: missing content",
      );
      const running = await createDelivery(dataSource, fixture, "processing", null);
      const otherBlocked = await createDelivery(
        dataSource,
        other,
        "dead",
        "GoogleDriveAccessError: revoked",
      );
      const missed = await createAttachmentEvent(dataSource, fixture);
      const folder = await dataSource.getRepository(IntegrationExternalResourceEntity).save(
        dataSource.getRepository(IntegrationExternalResourceEntity).create({
          connectionId: fixture.connection.id,
          providerResourceId: "selected-folder",
          resourceKind: "google-drive.folder",
          name: "Chosen folder",
        }),
      );
      const oldSecret = fixture.connection.secretReference;
      await reconnect(fixture);
      const deliveries = dataSource.getRepository(IntegrationEventDeliveryEntity);
      const retried = await deliveries.findOneByOrFail({ id: blocked.id });
      assert.equal(retried.status, "pending");
      assert.equal(retried.attemptCount, 0);
      assert.equal(retried.lastError, null);
      assert.equal((await deliveries.findOneByOrFail({ id: completed.id })).status, "succeeded");
      assert.equal((await deliveries.findOneByOrFail({ id: unrelated.id })).status, "dead");
      assert.equal((await deliveries.findOneByOrFail({ id: running.id })).status, "processing");
      assert.equal((await deliveries.findOneByOrFail({ id: otherBlocked.id })).status, "dead");
      assert.equal(
        (
          await deliveries.findOneByOrFail({
            outboxEventId: missed.id,
            workspaceIntegrationId: fixture.integration.id,
          })
        ).status,
        "pending",
      );
      const connection = await dataSource
        .getRepository(IntegrationConnectionEntity)
        .findOneByOrFail({ id: fixture.connection.id });
      assert.notEqual(connection.secretReference, oldSecret);
      assert.equal(connection.status, "connected");
      assert.ok(
        await dataSource
          .getRepository(IntegrationExternalResourceEntity)
          .findOneBy({ id: folder.id }),
      );
      const installation = await dataSource
        .getRepository(WorkspaceIntegrationEntity)
        .findOneByOrFail({ id: fixture.integration.id });
      assert.deepEqual(installation.config, fixture.integration.config);
      await deliveries.update(blocked.id, { status: "succeeded", attemptCount: 1 });
      await reconnect(fixture);
      assert.equal((await deliveries.findOneByOrFail({ id: blocked.id })).status, "succeeded");
      assert.equal(
        await deliveries.countBy({
          outboxEventId: missed.id,
          workspaceIntegrationId: fixture.integration.id,
        }),
        1,
      );
    },
  );

  await context.test(
    "a different Google account cannot take over existing folder mappings",
    async (t) => {
      const fixture = await createFixture(t, dataSource);
      t.mock.method(fixture.oauth, "readUserInfo", async () => ({
        accountId: "different-account",
        email: null,
      }));
      await assert.rejects(reconnect(fixture), /same Google account/u);
      const connection = await dataSource
        .getRepository(IntegrationConnectionEntity)
        .findOneByOrFail({ id: fixture.connection.id });
      assert.equal(connection.secretReference, fixture.connection.secretReference);
      assert.equal(connection.providerAccountId, fixture.connection.providerAccountId);
    },
  );
});

async function createFixture(context: TestContext, dataSource: DataSource): Promise<Fixture> {
  const user = await dataSource
    .getRepository(UserEntity)
    .save(dataSource.getRepository(UserEntity).create({ displayName: "Test owner" }));
  const workspace = await dataSource
    .getRepository(WorkspaceEntity)
    .save(
      dataSource
        .getRepository(WorkspaceEntity)
        .create({ name: "Test", slug: `drive-${randomUUID()}` }),
    );
  await dataSource
    .getRepository(WorkspaceMemberEntity)
    .save(
      dataSource
        .getRepository(WorkspaceMemberEntity)
        .create({ workspaceId: workspace.id, userId: user.id, role: "owner" }),
    );
  const integration = await dataSource.getRepository(WorkspaceIntegrationEntity).save(
    dataSource.getRepository(WorkspaceIntegrationEntity).create({
      workspaceId: workspace.id,
      pluginKey: "google-drive",
      pluginVersion: "0.1.0",
      installedByUserId: user.id,
      status: "connected",
      config: { rootFolder: { providerResourceId: "chosen-folder" } },
    }),
  );
  const provider = new ApiDataSourceProvider();
  context.mock.method(provider, "getDataSource", () => dataSource);
  const config = new IntegrationsConfigProvider();
  context.mock.method(config, "getConfig", () =>
    parseIntegrationsConfig({
      GOOGLE_DRIVE_CLIENT_ID: "test-client",
      GOOGLE_DRIVE_CLIENT_SECRET: "test-secret",
      GOOGLE_DRIVE_REDIRECT_URI: "https://example.com/callback",
      INTEGRATION_SECRET_ENCRYPTION_KEY: Buffer.alloc(32, 1).toString("base64"),
    }),
  );
  const secrets = new DatabaseIntegrationSecretProvider(provider, config);
  const secretReference = await secrets.put("old-refresh-token");
  const connection = await dataSource.getRepository(IntegrationConnectionEntity).save(
    dataSource.getRepository(IntegrationConnectionEntity).create({
      workspaceIntegrationId: integration.id,
      connectedByUserId: user.id,
      providerAccountId: "same-google-account",
      scopes: [...googleDriveOAuthScopes],
      secretReference,
    }),
  );
  const oauth = new GoogleDriveOAuthClient(config);
  context.mock.method(oauth, "exchangeCode", async () => ({
    accessToken: "test-access",
    expiresInSeconds: 3600,
    refreshToken: "new-refresh-token",
    scopes: [...googleDriveOAuthScopes],
  }));
  context.mock.method(oauth, "readUserInfo", async () => ({
    accountId: "same-google-account",
    email: null,
  }));
  return {
    access: new GoogleDriveAccessService(provider, oauth, secrets),
    connection,
    integration,
    oauth,
    service: new GoogleDriveOAuthService(
      provider,
      config,
      oauth,
      secrets,
      new IntegrationOutboxPublisher(provider),
    ),
    userId: user.id,
    workspaceId: workspace.id,
  };
}

async function reconnect(fixture: Fixture): Promise<void> {
  const start = await fixture.service.start(
    fixture.workspaceId,
    fixture.integration.id,
    fixture.userId,
  );
  const state = new URL(start.authorizationUrl).searchParams.get("state");
  assert.ok(state);
  await fixture.service.complete({ code: "fixture-code", state }, fixture.userId);
}

async function createAttachmentEvent(
  dataSource: DataSource,
  fixture: Fixture,
): Promise<IntegrationOutboxEventEntity> {
  const repository = dataSource.getRepository(IntegrationOutboxEventEntity);
  return repository.save(
    repository.create({
      entityId: randomUUID(),
      entityType: "attachment",
      eventName: "attachment.created.v1",
      occurredAt: new Date(),
      publishedAt: new Date(),
      workspaceId: fixture.workspaceId,
    }),
  );
}

async function createDelivery(
  dataSource: DataSource,
  fixture: Fixture,
  status: IntegrationEventDeliveryEntity["status"],
  lastError: string | null,
): Promise<IntegrationEventDeliveryEntity> {
  const event = await createAttachmentEvent(dataSource, fixture);
  const repository = dataSource.getRepository(IntegrationEventDeliveryEntity);
  return repository.save(
    repository.create({
      outboxEventId: event.id,
      workspaceIntegrationId: fixture.integration.id,
      pluginKey: "google-drive",
      pluginVersion: "0.1.0",
      status,
      lastError,
      attemptCount: 8,
    }),
  );
}
