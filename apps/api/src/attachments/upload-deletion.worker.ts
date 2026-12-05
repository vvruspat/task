import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from "@nestjs/common";
// biome-ignore lint/style/useImportType: Nest constructor injection needs the provider value at runtime.
import { ApiDataSourceProvider } from "../database/database.module.js";
import {
  type AttachmentUploadStore,
  attachmentUploadStoreToken,
} from "./attachment-upload.store.js";

@Injectable()
export class UploadDeletionWorker implements OnApplicationBootstrap, OnApplicationShutdown {
  private timer: NodeJS.Timeout | null = null;
  private running = false;
  private readonly logger = new Logger(UploadDeletionWorker.name);

  constructor(
    private readonly database: ApiDataSourceProvider,
    @Inject(attachmentUploadStoreToken) private readonly uploads: AttachmentUploadStore,
  ) {}

  onApplicationBootstrap(): void {
    if (this.database.getDataSource() === null) return;
    this.timer = setInterval(
      () =>
        void this.runOnce().catch((error: unknown) =>
          this.logger.error("Could not process deleted project uploads.", error),
        ),
      10_000,
    );
    this.timer.unref();
  }

  onApplicationShutdown(): void {
    if (this.timer !== null) clearInterval(this.timer);
  }

  async runOnce(): Promise<void> {
    const source = this.database.getDataSource();
    if (this.running || !source?.isInitialized) return;
    this.running = true;
    try {
      await source.transaction(async (manager) => {
        const pending = await manager.query<{ storage_key: string }[]>(
          "SELECT storage_key FROM pending_upload_deletions WHERE retry_at <= now() ORDER BY retry_at LIMIT 100 FOR UPDATE SKIP LOCKED",
        );
        for (const { storage_key: key } of pending) {
          const references = await manager.query<{ id: string }[]>(
            "SELECT id FROM attachments WHERE storage_key = $1 LIMIT 1",
            [key],
          );
          if (references.length === 0) {
            try {
              await this.uploads.remove(key);
            } catch (error: unknown) {
              this.logger.error("Could not remove a deleted project upload.", error);
              await manager.query(
                "UPDATE pending_upload_deletions SET retry_at = now() + interval '1 minute' WHERE storage_key = $1",
                [key],
              );
              continue;
            }
          }
          await manager.query("DELETE FROM pending_upload_deletions WHERE storage_key = $1", [key]);
        }
      });
    } finally {
      this.running = false;
    }
  }
}
