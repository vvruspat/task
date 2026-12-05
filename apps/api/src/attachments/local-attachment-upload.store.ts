import { randomUUID } from "node:crypto";
import { mkdir, open, realpath, rm } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { ServiceUnavailableException } from "@nestjs/common";
import type { AttachmentContentConfig } from "../integrations/integrations.config.js";
import type {
  AttachmentUploadStore,
  StoredTaskFileUpload,
  StoreTaskFileUploadInput,
} from "./attachment-upload.store.js";

export class LocalAttachmentUploadStore implements AttachmentUploadStore {
  constructor(private readonly config: AttachmentContentConfig) {}

  async store(input: StoreTaskFileUploadInput): Promise<StoredTaskFileUpload> {
    const storageRoot = this.requireStorageRoot();
    const directoryKey = `workspaces/${input.workspaceId}/tasks/${input.taskId}`;
    const storageKey = `${directoryKey}/${randomUUID()}`;
    const directoryPath = resolve(storageRoot, directoryKey);
    const filePath = resolve(storageRoot, storageKey);
    await mkdir(directoryPath, { mode: 0o700, recursive: true });
    const handle = await open(filePath, "wx", 0o600);
    try {
      await handle.writeFile(input.bytes);
    } catch (error) {
      await rm(filePath, { force: true });
      throw error;
    } finally {
      await handle.close();
    }
    return { sizeBytes: String(input.bytes.byteLength), storageKey };
  }

  async remove(storageKey: string): Promise<void> {
    const storageRoot = this.requireStorageRoot();
    const root = await realpath(storageRoot);
    const uuid = "[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}";
    if (!new RegExp(`^workspaces/${uuid}/tasks/${uuid}/${uuid}$`, "u").test(storageKey)) {
      throw new Error("Invalid managed upload key.");
    }
    const parent = dirname(resolve(root, storageKey));
    try {
      if ((await realpath(parent)) !== parent)
        throw new Error("Unexpected managed upload directory.");
      await rm(resolve(parent, basename(storageKey)), { force: true });
    } catch (error: unknown) {
      if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
    }
  }

  private requireStorageRoot(): string {
    if (this.config.storageRoot === null) {
      throw new ServiceUnavailableException(
        "ATTACHMENT_STORAGE_ROOT is required for task file uploads.",
      );
    }
    return this.config.storageRoot;
  }
}
