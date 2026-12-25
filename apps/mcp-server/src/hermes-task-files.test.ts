import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { link, mkdir, mkdtemp, realpath, rm, symlink, truncate, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { TaskApiFetch, UploadTaskFileResponse } from "@task/api-client";
import { registerChatFileUpload, registerPersonalFileUpload } from "./hermes-task-files.js";

const workspaceId = "11111111-1111-4111-8111-111111111111";
const projectId = "22222222-2222-4222-8222-222222222222";
const userId = "33333333-3333-4333-8333-333333333333";
const taskId = "44444444-4444-4444-8444-444444444444";
const baseUrl = "https://test.invalid";
const payload = Buffer.from([0, 5, 255, 1, 145, 86]);
const hash = createHash("sha256").update(payload).digest("hex");
async function setup(t: TestContext): Promise<{
  cacheDir: string;
  inputs: string;
  client: Client;
  uploads: Array<{ name: string; type: string; data: Buffer }>;
}> {
  const cacheDir = await realpath(await mkdtemp(join(tmpdir(), "chat-cache-")));
  const inputs = join(cacheDir, "documents", "native-inputs", hash);
  await mkdir(inputs, { recursive: true });
  const uploads: Array<{ name: string; type: string; data: Buffer }> = [];
  const stub: TaskApiFetch = async (url, init) => {
    assert.equal(
      url,
      baseUrl +
        "/workspaces/" +
        workspaceId +
        "/projects/" +
        projectId +
        "/tasks/" +
        taskId +
        "/attachments/uploads",
    );
    assert.equal(init.method, "POST");
    assert.equal(init.headers["x-task-user-id"], userId);
    assert.equal(init.headers["content-type"], "application/octet-stream");
    assert.ok(init.body instanceof ArrayBuffer);
    const name = decodeURIComponent(init.headers["x-task-file-name"] ?? "");
    const type = init.headers["x-task-file-mime-type"] ?? "";
    uploads.push({ name, type, data: Buffer.from(init.body) });
    const saved: UploadTaskFileResponse = {
      id: "id",
      workspaceId,
      targetType: "task",
      targetId: taskId,
      kind: "file",
      source: "native",
      title: name,
      sizeBytes: String(init.body.byteLength),
      storageKey: "private-path",
      createdByUserId: userId,
      createdAt: "timestamp",
      url: null,
      telegramFileId: null,
      providerResourceId: null,
      mimeType: type,
      modifiedAt: null,
      externalResourceId: null,
    };
    return Response.json(saved, { status: 201 });
  };
  t.mock.method(globalThis, "fetch", stub);
  const server = new McpServer({ name: "files", version: "1" });
  const config = { cacheDir, baseUrl, userId, workspaceId };
  registerPersonalFileUpload(server, config);
  registerChatFileUpload(server, config, async (number) => {
    assert.equal(number, 9);
    return { workspaceId, projectId, taskId };
  });
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "check", version: "1" });
  t.after(async () => {
    await client.close();
    await server.close();
    await rm(cacheDir, { recursive: true, force: true });
  });
  await server.connect(b);
  await client.connect(a);
  return { cacheDir, inputs, client, uploads };
}

test("Hermes uploads retained Telegram media, original documents, opaque files and short aliases as bytes", async (t) => {
  const { cacheDir, inputs, client, uploads } = await setup(t);
  await mkdir(join(cacheDir, "documents", "native-inputs", "0".repeat(64)));
  for (const [name, type] of [
    ["img_123456789abc.jpg", "image/jpeg"],
    ["audio_123456789abc.ogg", "audio/ogg"],
    ["audio_123456789abc.mp3", "audio/mpeg"],
    ["video_123456789abc.mp4", "video/mp4"],
    ["doc_123456789abc_Файл 1.pdf", "application/pdf"],
    ["doc_123456789abc_archive.zip", "application/zip"],
    ["doc_123456789abc_session.xyzunknown", "application/octet-stream"],
  ] as const) {
    const path = join(inputs, name);
    await writeFile(path, payload);
    const file = name.startsWith("img_") ? `/other/cache/images/${name}` : path;
    const response = await client.callTool({
      name: "project_attach_file",
      arguments: { number: 9, file },
    });
    assert.ok(!response.isError);
    assert.doesNotMatch(JSON.stringify(response), /private-path|native-inputs|11111111/);
    assert.deepEqual(uploads.at(-1), {
      name: name.replace(/^doc_123456789abc_/u, ""),
      type,
      data: payload,
    });
  }
  const alias = join(cacheDir, "documents", "files", "red-blue-green.ogg");
  await mkdir(join(cacheDir, "documents", "files"));
  await link(join(inputs, "audio_123456789abc.ogg"), alias);
  const personal = await client.callTool({
    name: "task_upload_file",
    arguments: { projectId, taskId, file: alias, fileName: "Голос.ogg" },
  });
  assert.ok(!personal.isError);
  assert.deepEqual(uploads.at(-1), { name: "Голос.ogg", type: "audio/ogg", data: payload });
  const generated = join(cacheDir, "generated", "images");
  await mkdir(generated, { recursive: true });
  const path = join(generated, "own.png");
  await writeFile(path, payload);
  assert.ok(
    !(await client.callTool({ name: "project_attach_file", arguments: { number: 9, file: path } }))
      .isError,
  );
  assert.equal(uploads.at(-1)?.type, "image/png");
});

test("Hermes rejects scope overrides, missing tasks, other profiles, symlinks, altered bytes and oversized files", async (t) => {
  const { cacheDir, inputs, client, uploads } = await setup(t);
  const name = "doc_123456789abc_test.zip";
  const real = join(inputs, name);
  const secret = join(cacheDir, "secret");
  await writeFile(secret, payload);
  await writeFile(real, payload);
  const linked = join(inputs, "img_bbbbbbbbbbbb.jpg");
  await symlink(secret, linked);
  const other = join(cacheDir, "other", "documents", "native-inputs", hash);
  await mkdir(other, { recursive: true });
  await writeFile(join(other, name), payload);
  for (const args of [
    { projectId },
    { taskId },
    { workspaceId },
    { userId },
    { number: 10 },
    { fileName: "../data" },
    { fileName: "bad\nname" },
    { file: secret },
    { file: linked },
    { file: join(other, name) },
    { file: "https://test.invalid/media" },
    { file: `../${name}` },
  ]) {
    const response = await client.callTool({
      name: "project_attach_file",
      arguments: { number: 9, file: real, ...args },
    });
    assert.equal(response.isError, true);
  }
  await writeFile(real, "different");
  const call = async (): Promise<void> => {
    assert.equal(
      (await client.callTool({ name: "project_attach_file", arguments: { number: 9, file: real } }))
        .isError,
      true,
    );
  };
  await call();
  await truncate(real, 0);
  await call();
  await truncate(real, 100 * 1024 * 1024 + 1);
  await call();
  assert.equal(uploads.length, 0);
});
