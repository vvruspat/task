import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { BadRequestException, UnauthorizedException } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify";
import { createApiDataSource } from "../data-source.js";
import { ApiDataSourceProvider } from "../database/database.module.js";
import { TypeOrmWorkspaceIntegrationsStore } from "../integrations/typeorm-workspace-integrations.store.js";
import {
  IntegrationConnectionEntity,
  StatusEntity,
  TaskEntity,
  TelegramChatEntity,
  UserEntity,
  WorkspaceEntity,
  WorkspaceIntegrationEntity,
  WorkspaceMemberEntity,
} from "../persistence/entities/index.js";
import { TypeOrmProjectReadStore } from "../projects/typeorm-project-read.store.js";
import { TelegramModule } from "./telegram.module.js";
import { TelegramMonitorService } from "./telegram-monitor.controller.js";
import { TypeOrmTelegramContextStore } from "./typeorm-telegram-context.store.js";

const url = process.env["TELEGRAM_MONITOR_TEST_DATABASE_URL"];

test("Hermes only consumes new, authorised audio observations once across two chats", {
  skip: !url,
}, async (t) => {
  if (!url) throw new Error("Missing test database");
  const db = createApiDataSource({ url });
  await db.initialize();

  await db.runMigrations();
  const owner = await db.manager.save(new UserEntity());
  const workspace = await db.manager.save(WorkspaceEntity, {
    name: "Test",
    slug: "monitor-" + randomUUID(),
  });
  const workspaceId = workspace.id;
  const secret = randomUUID();
  const previous = [
    process.env["HERMES_MONITOR_WORKSPACE_ID"],
    process.env["HERMES_MONITOR_SECRET"],
  ];
  t.after(async () => {
    for (const [index, name] of [
      "HERMES_MONITOR_WORKSPACE_ID",
      "HERMES_MONITOR_SECRET",
    ].entries()) {
      const value = previous[index];
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    try {
      await db.manager.delete(WorkspaceEntity, workspaceId);
      await db.manager.delete(UserEntity, owner.id);
    } finally {
      await db.destroy();
    }
  });
  process.env["HERMES_MONITOR_WORKSPACE_ID"] = workspaceId;
  process.env["HERMES_MONITOR_SECRET"] = secret;
  const member = { workspaceId, userId: owner.id };
  await db.manager.insert(WorkspaceMemberEntity, { ...member, role: "owner" });
  const integration = await db.manager.save(WorkspaceIntegrationEntity, {
    workspaceId,
    pluginKey: "telegram",
    pluginVersion: "0.1.0",
    installedByUserId: owner.id,
    status: "connected",
  });
  const app = await NestFactory.create<NestFastifyApplication>(
    TelegramModule,
    new FastifyAdapter(),
    { logger: false, abortOnError: false },
  );
  t.after(async () => {
    await app.close();
  });
  const provider = app.get(ApiDataSourceProvider);
  t.mock.method(provider, "getDataSource", () => db);
  const telegram = app.get(TypeOrmTelegramContextStore);
  const monitor = app.get(TelegramMonitorService);
  await app.listen(0, "127.0.0.1");
  const urlApi = await app.getUrl();
  const precheck = async (): Promise<unknown> => {
    const { stdout } = await promisify(execFile)(
      "python3",
      [fileURLToPath(new URL("../../../../deploy/hermes/task_monitor.py", import.meta.url))],
      {
        env: { PATH: process.env["PATH"], TASK_API_URL: urlApi, HERMES_MONITOR_SECRET: secret },
      },
    );
    return JSON.parse(stdout);
  };
  assert.deepEqual(await precheck(), { wakeAgent: false });
  const settings = new TypeOrmWorkspaceIntegrationsStore(provider);
  const projects = new TypeOrmProjectReadStore(provider);
  const a = await projects.createForWorkspace(workspaceId, owner.id, { title: "North" });
  const b = await projects.createForWorkspace(workspaceId, owner.id, { title: "South" });
  assert.equal(a.status, "created");
  assert.equal(b.status, "created");
  const status = await db.manager.findOneByOrFail(StatusEntity, {
    workspaceId,
    projectId: a.project.id,
  });
  await db.manager.insert(TaskEntity, {
    workspaceId,
    projectId: a.project.id,
    createdByUserId: owner.id,
    title: "Autumn",
    position: "0",
    number: 1,
    statusId: status.id,
  });
  async function connect(chatId: string): Promise<string> {
    const record = await db.manager.save(IntegrationConnectionEntity, {
      id: randomUUID(),
      workspaceIntegrationId: integration.id,
      connectedByUserId: owner.id,
      providerAccountId: chatId,
      secretReference: "test",
      connectedAt: new Date(),
      status: "connected",
    });
    await db.manager.insert(TelegramChatEntity, {
      telegramChatId: chatId,
      workspaceId,
      linkedByUserId: owner.id,
      historyAccessEnabled: true,
    });
    return record.id;
  }
  const firstChat = "-" + Date.now();
  const secondChat = firstChat + "2";
  const first = await connect(firstChat);
  const second = await connect(secondChat);
  const bind = async (id: string, ids: string[]): Promise<void> => {
    const result = await settings.updateTelegramConnectionSettings(
      workspaceId,
      integration.id,
      id,
      owner.id,
      { conversationHistoryAccess: true, monitorProjectIds: ids },
    );
    assert.equal(result.status, "updated");
    assert.deepEqual(result.connection.telegramSettings?.monitorProjectIds, [...ids].sort());
  };
  const message = {
    telegramChatId: firstChat,
    telegramThreadId: "3",
    telegramMessageId: "1",
    senderIsBot: false,
    senderDisplayName: "Private author",
    senderTelegramId: "5",
    text: "",
  };
  const audio = { fileName: "Autumn_v2.mp3", fileUniqueId: "private-handle" };
  const post = { ...message, audio };
  const poll = async () => monitor.poll(secret);
  const due = async (): Promise<void> => {
    await db.query(
      `UPDATE telegram_monitor_audio SET created_at=now()-interval '181 seconds' WHERE chat_id IN (SELECT chat_id FROM telegram_monitors WHERE workspace_id=$1)`,
      [workspaceId],
    );
  };
  await assert.rejects(monitor.poll("wrong"), UnauthorizedException);
  assert.equal((await telegram.recordChatMessage(post)).status, "monitoring_disabled");
  await bind(first, [a.project.id]);
  await bind(second, [b.project.id, a.project.id]);
  await assert.rejects(bind(first, [randomUUID()]), BadRequestException);
  assert.equal((await telegram.recordChatMessage(post)).status, "stored");
  assert.equal((await telegram.recordChatMessage(post)).status, "duplicate");
  await bind(first, [a.project.id]);
  await telegram.recordChatMessage({ ...post, telegramMessageId: "2" });
  const reply = {
    ...message,
    replyToTelegramMessageId: "1",
    telegramMessageId: "3",
    text: "New chorus",
  };
  await telegram.recordChatMessage(reply);
  await telegram.recordChatMessage({
    ...reply,
    telegramMessageId: "8",
    text: "/connect private",
  });
  await telegram.recordChatMessage({
    ...reply,
    telegramChatId: secondChat,
    text: "Different chat",
  });
  await telegram.recordChatMessage({
    ...reply,
    telegramMessageId: "4",
    telegramThreadId: "6",
    text: "Different topic",
  });
  await telegram.recordChatMessage({
    ...reply,
    telegramMessageId: "5",
    senderIsBot: true,
    text: "Other bot",
  });
  assert.equal((await poll()).wakeAgent, false);
  await db.query(
    `UPDATE telegram_monitor_audio SET created_at=now()-interval '75 seconds' WHERE file_unique_id=$1 AND chat_id IN (SELECT chat_id FROM telegram_monitors WHERE workspace_id=$2)`,
    [audio.fileUniqueId, workspaceId],
  );
  assert.equal((await poll()).wakeAgent, false, "a recent reply resets the quiet window");
  await db.query(
    `UPDATE telegram_chat_messages SET created_at=now()-interval '100 seconds' WHERE telegram_chat_id IN ($1,$2) AND telegram_message_id>=3`,
    [firstChat, secondChat],
  );
  await due();
  assert.equal(await telegram.takeMonitorContext(randomUUID()), null);
  const results = await Promise.all([poll(), poll()]);
  assert.equal(results.filter((r) => r.wakeAgent).length, 1);
  assert.deepEqual(results.find((r) => r.wakeAgent)?.context, {
    fileName: audio.fileName,
    caption: "",
    projects: [{ title: "North", tasks: ["Autumn"] }],
    replies: ["New chorus"],
  });
  await telegram.recordChatMessage({ ...post, telegramChatId: secondChat });
  await due();
  await db.manager.update(WorkspaceMemberEntity, member, { role: "member" });
  assert.equal((await poll()).wakeAgent, false);
  assert.equal(
    (
      await settings.updateTelegramConnectionSettings(
        workspaceId,
        integration.id,
        first,
        owner.id,
        { conversationHistoryAccess: true, monitorProjectIds: [] },
      )
    ).status,
    "forbidden",
  );
  await db.manager.update(WorkspaceMemberEntity, member, { role: "owner" });
  const actual = await precheck();
  assert.ok(
    actual && typeof actual === "object" && "wakeAgent" in actual && actual.wakeAgent === true,
  );
  assert.match(JSON.stringify(actual), /South/);
  assert.match(JSON.stringify(actual), /North/);
  assert.doesNotMatch(JSON.stringify(actual), /private-handle|Private author|New chorus/);
  await telegram.recordChatMessage({
    ...post,
    telegramMessageId: "6",
    audio: { ...audio, fileUniqueId: "another" },
  });
  await due();
  await settings.updateTelegramConnectionSettings(workspaceId, integration.id, first, owner.id, {
    conversationHistoryAccess: false,
  });
  await settings.updateTelegramConnectionSettings(workspaceId, integration.id, first, owner.id, {
    conversationHistoryAccess: true,
  });
  assert.equal((await poll()).wakeAgent, false);
  await bind(first, [a.project.id]);
  await telegram.recordChatMessage({ ...post, telegramMessageId: "7" });
  await due();
  await db.manager.update(IntegrationConnectionEntity, first, {
    connectedAt: new Date(Date.now() + 10000),
  });
  assert.equal((await poll()).wakeAgent, false);
});
