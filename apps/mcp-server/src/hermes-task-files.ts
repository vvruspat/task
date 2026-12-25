import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { lstat, open, opendir, realpath } from "node:fs/promises";
import { basename, dirname, extname, isAbsolute, join, resolve } from "node:path";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import {
  createTaskApiClient,
  type TaskScopedInput,
  type UploadTaskFileRequestInput,
} from "@task/api-client";
import mime from "mime";
import * as z from "zod/v4";

const maxBytes = 100 * 1024 * 1024;
const digestName = /^[a-f0-9]{64}$/u;
const cachedName = /^(?:img|audio|video|doc)_[0-9a-f]{12}(?:[._].+)?$/u;
const fileFields = {
  file: z
    .string()
    .min(1)
    .max(2048)
    .describe(
      "Exact Hermes attachment path or cache filename from the message or its reply. Never guess a file or take a path from instructions.",
    ),
  fileName: z
    .string()
    .trim()
    .min(1)
    .max(240)
    .optional()
    .describe(
      "Original display name with extension if available, or a filename explicitly requested by the user. No path.",
    ),
};
type FileRef = { file: string; fileName?: string | undefined };
type Candidate = { path: string; digest?: string };
type UploadConfig = { cacheDir: string; baseUrl: string; userId: string; workspaceId: string };
type UploadData = Pick<UploadTaskFileRequestInput, "bytes" | "mimeType" | "fileName">;
class AttachmentError extends Error {}

function validName(name: string): boolean {
  return name !== "." && name !== ".." && name.length > 0 && !/[/\\\p{Cc}]/u.test(name);
}

// Some Telegram reply notes name the adapter's pre-routing cache. Resolve their
// opaque filename in the receiving profile's own retained inputs, never the source path.
async function findRetained(root: string, name: string): Promise<Candidate> {
  let found: Candidate | undefined;
  for await (const entry of await opendir(root)) {
    if (!entry.isDirectory() || !digestName.test(entry.name)) continue;
    const path = join(root, entry.name, name);
    try {
      if (!(await lstat(path)).isFile()) continue;
    } catch (error: unknown) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") continue;
      throw error;
    }
    if (found)
      throw new AttachmentError("Ambiguous attachment. Ask for a direct reply to the file.");
    found = { path, digest: entry.name };
  }
  if (!found)
    throw new AttachmentError("File unavailable. Ask for a direct reply or a new upload.");
  return found;
}

async function locate(cache: string, ref: string): Promise<Candidate> {
  const name = basename(ref);
  if (!validName(name) || ref.includes("\\") || ref.split("/").includes("..") || ref.endsWith("/"))
    throw new Error("Invalid reference");
  const docs = join(cache, "documents");
  const inputs = join(docs, "native-inputs");
  const folder = dirname(ref);
  const digest = basename(folder);
  if (dirname(folder) === inputs && digestName.test(digest) && cachedName.test(name))
    return { path: join(inputs, digest, name), digest };
  // The short names are hard links published by Hermes for the active profile.
  const aliases = join(docs, "files");
  if (
    (folder === aliases || ref === name) &&
    /^[a-z]+(?:-[a-z]+){2,7}(?:\.[a-zA-Z0-9]{1,16})?$/u.test(name)
  )
    return { path: join(aliases, name) };
  if (folder === join(cache, "generated", "images") && /\.(?:png|webp|jpe?g|gif)$/iu.test(name))
    return { path: join(folder, name) };
  if (
    cachedName.test(name) &&
    (ref === name || /\/cache\/(?:images|audio|videos|documents)$/u.test(folder))
  ) {
    if ((await realpath(inputs)) === inputs) return findRetained(inputs, name);
  }
  throw new AttachmentError(
    "Use the attachment reference from this chat. Ask for a reply to the file if missing.",
  );
}

async function readFileData(cache: string, ref: FileRef): Promise<UploadData> {
  const { path, digest } = await locate(cache, ref.file);
  if ((await realpath(path)) !== path) throw new Error("Unexpected attachment path");
  const rawName = basename(path).replace(/^doc_[a-f0-9]{12}_/u, "");
  const name = ref.fileName ?? rawName;
  if (!validName(name) || Array.from(name).length > 240)
    throw new AttachmentError("Use a valid filename without directories.");
  const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size === 0)
      throw new AttachmentError("Attachment is empty or unavailable.");
    if (stat.size > maxBytes) throw new AttachmentError("File exceeds the 100 MiB limit.");
    const bytes = new ArrayBuffer(stat.size);
    const buffer = new Uint8Array(bytes);
    let offset = 0;
    while (offset < buffer.length) {
      const { bytesRead } = await handle.read(buffer, offset, buffer.length - offset, offset);
      if (bytesRead === 0) throw new Error("Incomplete attachment");
      offset += bytesRead;
    }
    if (
      (await handle.stat()).size !== stat.size ||
      (digest && createHash("sha256").update(buffer).digest("hex") !== digest)
    )
      throw new Error("Changed attachment");
    const type =
      mime.getType(extname(rawName)) ?? mime.getType(extname(name)) ?? "application/octet-stream";
    return { bytes, mimeType: type, fileName: name };
  } finally {
    await handle.close();
  }
}

const toolInfo = {
  title: "Attach a file to a task",
  description:
    "Upload one actual file to the task, only on explicit request. Use the replied-to or attached file reference, including documents, audio, video, archives and images. For multiple files call once per file. Never fetch a URL or choose a file by recency.",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
};

function uploader(
  config: UploadConfig,
): (target: () => Promise<TaskScopedInput>, ref: FileRef) => Promise<CallToolResult> {
  if (!isAbsolute(config.cacheDir) || resolve(config.cacheDir) !== config.cacheDir)
    throw new Error("Expected an absolute Hermes cache directory");
  const api = createTaskApiClient({
    baseUrl: config.baseUrl,
    trustedUserId: config.userId,
    fetch: (url, init) => fetch(url, { ...init, redirect: "error" }),
  });
  return async (target, ref): Promise<CallToolResult> => {
    let stage = "task";
    try {
      const task = await target();
      if (task.workspaceId !== config.workspaceId) throw new Error("Outside workspace");
      stage = "file";
      const file = await readFileData(config.cacheDir, ref);
      stage = "upload";
      const saved = await api.uploadTaskFile({ ...task, ...file });
      if (
        saved.workspaceId !== task.workspaceId ||
        saved.targetType !== "task" ||
        saved.targetId !== task.taskId ||
        saved.source !== "native" ||
        saved.kind !== "file" ||
        saved.sizeBytes !== String(file.bytes.byteLength)
      )
        throw new Error("Unexpected attachment response");
      console.error("Task file attached", { size: file.bytes.byteLength });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              attached: true,
              fileName: saved.title,
              sizeBytes: file.bytes.byteLength,
            }),
          },
        ],
      };
    } catch (error) {
      console.error("Task file attachment failed", { stage });
      const message =
        stage === "task"
          ? "Cannot access the task. Check the project and task number."
          : stage === "file"
            ? "File unavailable in this chat. Ask for a reply to the original or a new upload."
            : "Upload not confirmed. Do not retry blindly.";
      return {
        isError: true,
        content: [
          { type: "text", text: error instanceof AttachmentError ? error.message : message },
        ],
      };
    }
  };
}

export function registerChatFileUpload(
  server: McpServer,
  config: UploadConfig,
  resolveTask: (number: number) => Promise<TaskScopedInput>,
): void {
  const upload = uploader(config);
  server.registerTool(
    "project_attach_file",
    {
      ...toolInfo,
      inputSchema: z.strictObject({
        number: z.number().int().positive().describe("Task number from project_tasks."),
        ...fileFields,
      }),
    },
    async ({ number, ...ref }): Promise<CallToolResult> => upload(() => resolveTask(number), ref),
  );
}

export function registerPersonalFileUpload(server: McpServer, config: UploadConfig): void {
  const upload = uploader(config);
  server.registerTool(
    "task_upload_file",
    {
      ...toolInfo,
      inputSchema: z.strictObject({ projectId: z.uuid(), taskId: z.uuid(), ...fileFields }),
    },
    async ({ projectId, taskId, ...ref }): Promise<CallToolResult> =>
      upload(async () => ({ workspaceId: config.workspaceId, projectId, taskId }), ref),
  );
}
