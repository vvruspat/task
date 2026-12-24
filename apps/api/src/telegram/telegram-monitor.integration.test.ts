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
  TelegramChatEntity,
  UserEntity,
  WorkspaceEntity,
  WorkspaceIntegrationEntity,
  WorkspaceMemberEntity,
} from "../persistence/entities/index.js";
import { TypeOrmProjectReadStore } from "../projects/typeorm-project-read.store.js";
import { TelegramModule } from "./telegram.module.js";
import { TelegramMonitorDelivery, TelegramMonitorService } from "./telegram-monitor.controller.js";
import { parseMonitorCommand } from "./telegram-monitor-rules.js";
import { TypeOrmTelegramContextStore } from "./typeorm-telegram-context.store.js";

const url = process.env["TELEGRAM_MONITOR_TEST_DATABASE_URL"];

test("Hermes monitors only active chat rules and routes a validated reply at most once", {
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
  const previous = new Map(
    [
      "HERMES_MONITOR_WORKSPACE_ID",
      "HERMES_MONITOR_SECRET",
      "HERMES_MONITOR_SEND_REPLIES",
      "TELEGRAM_BOT_TOKEN",
    ].map((key) => [key, process.env[key]] as const),
  );
  t.after(async () => {
    for (const [name, value] of previous) {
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
  process.env["HERMES_MONITOR_SEND_REPLIES"] = "true";
  process.env["TELEGRAM_BOT_TOKEN"] = "123456:test-only";
  const send = t.mock.method(app.get(TelegramMonitorDelivery), "send", async () => {});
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
  const command = async (
    text: string,
    source: string,
    chat = firstChat,
    thread = "3",
  ): Promise<string> => {
    const command = parseMonitorCommand(text);
    assert.ok(command);
    return monitor.manage({
      workspaceId,
      userId: owner.id,
      telegramChatId: chat,
      telegramThreadId: thread,
      sourceMessageId: source,
      command,
    });
  };
  const message = {
    telegramChatId: firstChat,
    telegramThreadId: "3",
    senderIsBot: false,
    senderDisplayName: "Private author",
    senderTelegramId: "5",
    observation: { attachment: null },
  };
  const post = async (id: string, text: string, chat = firstChat, thread = "3") =>
    telegram.recordChatMessage({
      ...message,
      telegramMessageId: id,
      text,
      telegramChatId: chat,
      telegramThreadId: thread,
    });
  const poll = async () => monitor.poll(secret);
  const due = async (): Promise<void> => {
    await db.query(
      `UPDATE telegram_monitor_events SET created_at=now()-interval '181 seconds' WHERE rule_id IN (SELECT id FROM telegram_monitor_rules WHERE workspace_id=$1)`,
      [workspaceId],
    );
  };
  const complete = async (batchId: string | null, index = 0) =>
    monitor.complete(secret, { batchId, messageIndex: index, reply: "Когда будет готово?" });
  await assert.rejects(monitor.poll("wrong"), UnauthorizedException);
  await bind(first, [a.project.id]);
  await assert.rejects(bind(first, [randomUUID()]), BadRequestException);
  await post("1", "Срочно, никто не ответил");
  assert.equal((await poll()).wakeAgent, false);
  const instruction = "Если увидишь «срочно», спроси про срок";
  const saved = await command(instruction, "3");
  assert.match(saved, /Сохранил правило/);
  const id = saved.match(/№(\d+)/u)?.[1];
  assert.ok(id);
  assert.match(await command("покажи правила", "4"), /срочно/);
  assert.doesNotMatch(await command("покажи правила", "4", secondChat), /срочно/);
  assert.doesNotMatch(await command("покажи правила", "4", firstChat, "9"), /срочно/);
  assert.match(await command(instruction, "5"), /уже есть/);
  await post("2", "срочно");
  await post("6", "обычный разговор");
  await post("7", "срочно", firstChat, "4");
  await post("8", "срочно", secondChat);
  await telegram.recordChatMessage({ ...message, telegramMessageId: "9", text: "/connect срочно" });
  await telegram.recordChatMessage({
    ...message,
    telegramMessageId: "10",
    text: "срочно",
    senderIsBot: true,
  });
  await due();
  assert.equal((await poll()).wakeAgent, false);
  assert.equal((await post("11", "СРОЧНО нужен ответ")).status, "stored");
  assert.equal((await post("11", "СРОЧНО нужен ответ")).status, "duplicate");
  assert.equal(await telegram.takeMonitorContext(randomUUID()), null);
  const calls = await Promise.all([poll(), poll()]);
  assert.equal(calls.filter((item) => item.wakeAgent).length, 1);
  const batch = calls.find((item) => item.wakeAgent);
  assert.ok(batch?.batchId);
  assert.deepEqual(batch.context, {
    instruction,
    projects: ["North"],
    messages: [{ text: "СРОЧНО нужен ответ", attachment: null }],
  });
  await assert.rejects(
    monitor.complete(secret, {
      batchId: batch.batchId,
      messageIndex: 0,
      reply: "foo",
      chatId: secondChat,
    }),
    BadRequestException,
  );
  await assert.rejects(monitor.complete("wrong", {}), UnauthorizedException);
  assert.equal((await complete(batch.batchId, 1)).status, "stale");
  const completeViaApi = async (): Promise<unknown> => {
    const response = await fetch(urlApi + "/internal/telegram/monitor/complete", {
      method: "POST",
      headers: { "x-task-monitor-secret": secret, "content-type": "application/json" },
      body: JSON.stringify({
        batchId: batch.batchId,
        messageIndex: 0,
        reply: "Когда будет готово?",
      }),
    });
    assert.equal(response.status, 200);
    const payload: unknown = await response.json();
    return payload;
  };
  const results = await Promise.all([completeViaApi(), completeViaApi()]);
  assert.deepEqual(
    results
      .map((item) => (item && typeof item === "object" && "status" in item ? item.status : null))
      .sort(),
    ["sent", "stale"],
  );
  assert.equal(send.mock.calls.length, 1);
  assert.deepEqual(send.mock.calls[0]?.arguments, [
    { chatId: firstChat, threadId: "3", messageId: "11" },
    "Когда будет готово?",
  ]);

  // No project selection is required. Semantic rules aggregate new messages in a single topic.
  const semantic = "Если договорились о встрече, напомни про повестку";
  await command(semantic, "12", secondChat);
  await post("13", "Встречаемся завтра", secondChat);
  await post("14", "В десять", secondChat);
  await telegram.recordChatMessage({
    ...message,
    telegramChatId: secondChat,
    telegramMessageId: "15",
    text: "",
    observation: { attachment: "document notes.pdf" },
  });
  assert.equal((await poll()).wakeAgent, false);
  await due();
  await db.manager.update(WorkspaceMemberEntity, member, { role: "member" });
  assert.equal((await poll()).wakeAgent, false);
  assert.match(await command("удали все правила", "16"), /администратор/);
  await db.manager.update(WorkspaceMemberEntity, member, { role: "owner" });
  const grouped = await poll();
  assert.ok(grouped.batchId);
  assert.deepEqual(grouped.context, {
    instruction: semantic,
    projects: [],
    messages: [
      { text: "Встречаемся завтра", attachment: null },
      { text: "В десять", attachment: null },
      { text: "", attachment: "document notes.pdf" },
    ],
  });
  assert.equal((await poll()).wakeAgent, false);
  await db.query(
    "UPDATE telegram_monitor_events SET claimed_at=now()-interval '6 minutes' WHERE batch_id=$1",
    [grouped.batchId],
  );
  const retry = await poll();
  assert.ok(retry.batchId);
  assert.notEqual(grouped.batchId, retry.batchId);
  assert.equal((await complete(grouped.batchId)).status, "stale");
  await command("удали все правила", "17", secondChat);
  assert.equal((await complete(retry.batchId)).status, "stale");
  await bind(first, [b.project.id]);
  assert.match(await command("правила", "17"), /срочно/);
  await settings.updateTelegramConnectionSettings(workspaceId, integration.id, first, owner.id, {
    conversationHistoryAccess: true,
    monitorProjectIds: [],
    preserveMonitorRules: true,
  });
  assert.match(await command("правила", "17"), /срочно/);
  await post("18", "срочно");
  const prior = await poll();
  assert.ok(prior.batchId);
  await command(`измени правило ${id}: если увидишь «отчёт», уточни версию`, "19");
  assert.equal((await complete(prior.batchId)).status, "stale");
  await post("20", "срочно");
  assert.equal((await poll()).wakeAgent, false);
  await post("21", "Отчёт");
  const edit = await poll();
  assert.ok(edit.batchId);
  await command(`отмени правило №${id}`, "22");
  assert.equal((await complete(edit.batchId)).status, "stale");
  assert.equal(send.mock.calls.length, 1);
  await command(instruction, "23");
  await post("230", "срочно");
  const pendingPreview = await poll();
  assert.ok(pendingPreview.batchId);
  process.env["HERMES_MONITOR_SEND_REPLIES"] = "false";
  assert.equal((await complete(pendingPreview.batchId)).status, "preview");
  assert.equal(send.mock.calls.length, 1);
  process.env["HERMES_MONITOR_SEND_REPLIES"] = "true";
  await post("24", "срочно");
  await settings.updateTelegramConnectionSettings(workspaceId, integration.id, first, owner.id, {
    conversationHistoryAccess: false,
  });
  await settings.updateTelegramConnectionSettings(workspaceId, integration.id, first, owner.id, {
    conversationHistoryAccess: true,
  });
  assert.equal((await poll()).wakeAgent, false);
  await bind(second, [b.project.id, a.project.id]);
  await command(instruction, "25", secondChat);
  await post("26", "срочно", secondChat);
  await db.manager.update(IntegrationConnectionEntity, second, {
    connectedAt: new Date(Date.now() + 10000),
  });
  assert.equal((await poll()).wakeAgent, false);
});
