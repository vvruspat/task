import type { GoogleDriveFile } from "../integrations/google-drive.client.js";
import { stableGoogleDriveId } from "../integrations/google-drive-id.js";
import type { TaskAttachment } from "./attachments.contracts.js";

export type TaskFileExport = {
  attachmentId: string;
  providerId: string;
  completed: boolean;
};

export function mergeGoogleDriveFiles(
  native: readonly TaskAttachment[],
  files: readonly GoogleDriveFile[],
  exports: readonly TaskFileExport[],
  indexed: ReadonlyArray<{ id: string; providerResourceId: string; createdAt: Date }>,
  scope: Readonly<{ connectionId: string; workspaceId: string; taskId: string }>,
): TaskAttachment[] {
  const present = new Set(files.map((file) => file.id));
  const exportedIds = new Set(
    exports
      .filter((item) => item.completed || present.has(item.providerId))
      .map((item) => item.attachmentId),
  );
  const resources = new Map(indexed.map((resource) => [resource.providerResourceId, resource]));
  const cloudFiles = files.map((file): TaskAttachment => {
    const resource = resources.get(file.id);
    return {
      id: resource?.id ?? stableGoogleDriveId(`file:${scope.connectionId}:${file.id}`),
      workspaceId: scope.workspaceId,
      targetType: "task",
      targetId: scope.taskId,
      kind: "link",
      source: "google_drive",
      title: file.name,
      url: file.webViewLink ?? `https://drive.google.com/open?id=${encodeURIComponent(file.id)}`,
      createdAt: resource?.createdAt ?? new Date(file.createdAt ?? file.modifiedAt ?? Date.now()),
      modifiedAt: file.modifiedAt === null ? null : new Date(file.modifiedAt),
      externalResourceId: resource?.id ?? null,
      providerResourceId: file.id,
      createdByUserId: null,
      storageKey: null,
      sizeBytes: null,
      mimeType: file.mimeType,
      telegramFileId: null,
    };
  });
  return [...native.filter((file) => !exportedIds.has(file.id)), ...cloudFiles];
}
