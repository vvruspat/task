import assert from "node:assert/strict";
import test from "node:test";
import type { GoogleDriveFile } from "../integrations/google-drive.client.js";
import type { TaskAttachment } from "./attachments.contracts.js";
import { mergeGoogleDriveFiles } from "./google-drive-task-files.js";

const scope = { connectionId: "connection", workspaceId: "workspace", taskId: "task" };
const modifiedAt = "2026-12-01T10:00:00Z";
function local(id: string): TaskAttachment {
  return {
    id,
    workspaceId: scope.workspaceId,
    targetType: "task",
    targetId: scope.taskId,
    kind: "file",
    source: "native",
    title: "Descent.wav",
    url: null,
    storageKey: id,
    telegramFileId: null,
    mimeType: "audio/wav",
    sizeBytes: "100",
    createdByUserId: null,
    createdAt: new Date(modifiedAt),
    externalResourceId: null,
    modifiedAt: null,
    providerResourceId: null,
  };
}
const file: GoogleDriveFile = {
  id: "provider-id",
  appProperties: {},
  mimeType: "audio/wav",
  modifiedAt,
  name: "renamed.wav",
  parentId: "folder",
  version: "2",
  webViewLink: null,
};
const mappings = [
  { attachmentId: "exported", providerId: file.id, completed: true },
  { attachmentId: "pending", providerId: "reserved-id", completed: false },
];
const native = ["exported", "pending", "local"].map(local);
test("empty Drive folder removes only completed exports and discovered files", () => {
  const result = mergeGoogleDriveFiles(
    native,
    [],
    mappings,
    [{ id: "stale", providerResourceId: "missing", createdAt: new Date(modifiedAt) }],
    scope,
  );
  assert.deepEqual(
    result.map((item) => item.id),
    ["pending", "local"],
  );
});
test("Drive rename and restoration show one live file without duplicating a native export", () => {
  const result = mergeGoogleDriveFiles(
    native,
    [file],
    mappings,
    [{ id: "resource", providerResourceId: file.id, createdAt: new Date(modifiedAt) }],
    scope,
  );
  assert.deepEqual(
    result.map((item) => item.id),
    ["pending", "local", "resource"],
  );
  assert.equal(result.at(-1)?.title, "renamed.wav");
  assert.equal(result.at(-1)?.source, "google_drive");
});
