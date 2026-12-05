"use client";

import type { TaskAttachment, TaskSummary } from "@task/api-client";
import { FilePanel, type FilePanelItem } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

export function TaskFiles({ task }: Readonly<{ task: TaskSummary }>): ReactNode {
  const { t } = useI18n();
  const [files, setFiles] = useState<TaskAttachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const latestLoad = useRef<AbortController | null>(null);
  const load = useCallback(async (): Promise<void> => {
    latestLoad.current?.abort();
    const controller = new AbortController();
    latestLoad.current = controller;
    setLoading(true);
    try {
      const query = new URLSearchParams({
        projectId: task.projectId,
        workspaceId: task.workspaceId,
      });
      const response = await fetch(
        `/api/workspace/tasks/${encodeURIComponent(task.id)}/attachments?${query.toString()}`,
        { cache: "no-store", signal: controller.signal },
      );
      const value: unknown = await response.json();
      if (!response.ok || !isTaskAttachmentArray(value)) {
        throw new Error(readResponseError(value, t("files.loadError")));
      }
      if (controller.signal.aborted) return;
      setFiles(value);
      setError(null);
    } catch (loadError: unknown) {
      if (controller.signal.aborted) return;
      setError(loadError instanceof Error ? loadError.message : t("files.loadError"));
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [t, task.id, task.projectId, task.workspaceId]);

  useEffect(() => {
    void load();
    return () => latestLoad.current?.abort();
  }, [load]);

  const uploadFiles = useCallback(
    async (selectedFiles: FileList | readonly File[]): Promise<void> => {
      const uploadQueue = Array.from(selectedFiles);
      if (uploadQueue.length === 0 || uploading) return;
      setUploading(true);
      setError(null);
      let uploadFailure: string | null = null;
      try {
        const query = new URLSearchParams({
          projectId: task.projectId,
          workspaceId: task.workspaceId,
        });
        for (const file of uploadQueue) {
          const response = await fetch(
            `/api/workspace/tasks/${encodeURIComponent(task.id)}/attachments?${query.toString()}`,
            {
              body: file,
              headers: {
                "content-type": file.type || "application/octet-stream",
                "x-task-file-name": encodeURIComponent(file.name),
              },
              method: "POST",
            },
          );
          const value: unknown = await response.json();
          if (!response.ok || !isTaskAttachment(value)) {
            throw new Error(readResponseError(value, t("files.uploadError")));
          }
        }
      } catch (uploadError: unknown) {
        uploadFailure = uploadError instanceof Error ? uploadError.message : t("files.uploadError");
      } finally {
        await load();
        if (uploadFailure !== null) setError(uploadFailure);
        setUploading(false);
      }
    },
    [load, t, task.id, task.projectId, task.workspaceId, uploading],
  );

  return (
    <FilePanel
      files={files.map(
        (file): FilePanelItem => ({
          key: `${file.source}:${file.id}`,
          label: file.title ?? t("files.untitled"),
          href: taskFileUrl(task, file),
          ...(file.source === "google_drive"
            ? { badge: { color: "blue", label: t("files.googleDrive") } }
            : file.source === "yandex_disk"
              ? { badge: { color: "red", label: t("files.yandexDisk") } }
              : {}),
        }),
      )}
      labels={{
        loading: t("common.loading"),
        choose: t("files.choose"),
        dropHint: t("files.dropHint"),
        dropLabel: t("files.dropLabel"),
        dropNow: t("files.dropNow"),
        empty: t("files.empty"),
        refresh: t("files.refresh"),
        title: t("files.title"),
        uploading: t("files.uploading"),
      }}
      loading={loading}
      uploading={uploading}
      error={error}
      onRefresh={load}
      onUpload={uploadFiles}
    />
  );
}

function taskFileUrl(task: TaskSummary, file: TaskAttachment): string | null {
  if (file.url !== null) return file.url;
  if (file.kind !== "file" || file.source !== "native") return null;
  const query = new URLSearchParams({
    projectId: task.projectId,
    workspaceId: task.workspaceId,
  });
  return `/api/workspace/tasks/${encodeURIComponent(task.id)}/attachments/${encodeURIComponent(file.id)}/content?${query.toString()}`;
}

function isTaskAttachmentArray(value: unknown): value is TaskAttachment[] {
  return Array.isArray(value) && value.every(isTaskAttachment);
}

function isTaskAttachment(value: unknown): value is TaskAttachment {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["workspaceId"] === "string" &&
    typeof value["targetId"] === "string" &&
    (value["targetType"] === "task" ||
      value["targetType"] === "project" ||
      value["targetType"] === "comment") &&
    (value["kind"] === "file" || value["kind"] === "link" || value["kind"] === "telegram_file") &&
    isNullableString(value["title"]) &&
    isNullableString(value["url"]) &&
    isNullableString(value["storageKey"]) &&
    isNullableString(value["telegramFileId"]) &&
    isNullableString(value["mimeType"]) &&
    isNullableString(value["sizeBytes"]) &&
    isNullableString(value["createdByUserId"]) &&
    isNullableString(value["externalResourceId"]) &&
    isNullableString(value["modifiedAt"]) &&
    isNullableString(value["providerResourceId"]) &&
    (value["source"] === "native" ||
      value["source"] === "google_drive" ||
      value["source"] === "yandex_disk") &&
    typeof value["createdAt"] === "string"
  );
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function readResponseError(value: unknown, fallback: string): string {
  return isRecord(value) && typeof value["error"] === "string" ? value["error"] : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
