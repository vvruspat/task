"use client";

import type { WorkspaceStatus } from "@task/api-client";
import { type MutateStatus, StatusEditor } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { updateProjectStatuses } from "../lib/use-workspace-data";

type ProjectStatusesManagerProps = {
  projectId: string;
  statuses: WorkspaceStatus[];
  workspaceId: string;
};

export function ProjectStatusesManager({
  projectId,
  statuses,
  workspaceId,
}: Readonly<ProjectStatusesManagerProps>): ReactNode {
  const { t } = useI18n();
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState("#A1A1AA");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [orderedStatuses, setOrderedStatuses] = useState(statuses);
  useEffect(() => setOrderedStatuses(statuses), [statuses]);
  const nextPosition = useMemo(
    () =>
      String(
        orderedStatuses.reduce((maximum, status) => {
          const position = Number(status.position);
          return Number.isFinite(position) ? Math.max(maximum, position) : maximum;
        }, 0) + 1000,
      ),
    [orderedStatuses],
  );

  async function persistOrder(nextStatuses: WorkspaceStatus[]): Promise<void> {
    if (busy || nextStatuses.every((status, index) => status.id === orderedStatuses[index]?.id)) {
      return;
    }
    const previous = orderedStatuses;
    setOrderedStatuses(nextStatuses);
    setBusy(true);
    setError(null);
    const response = await fetch(statusReorderUrl(workspaceId, projectId), {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ statusIds: nextStatuses.map((status) => status.id) }),
    });
    if (!response.ok) {
      setOrderedStatuses(previous);
      setError(await readError(response, t("statuses.reorderError")));
      setBusy(false);
      return;
    }
    const body: unknown = await response.json();
    if (!isWorkspaceStatusList(body)) {
      setOrderedStatuses(previous);
      setError(t("statuses.invalidOrder"));
      setBusy(false);
      return;
    }
    setOrderedStatuses(body);
    updateProjectStatuses(projectId, body);
    setBusy(false);
  }

  async function createStatus(): Promise<void> {
    if (newName.trim().length === 0) return;
    setBusy(true);
    setError(null);
    const response = await fetch(statusCollectionUrl(workspaceId, projectId), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: newName.trim(),
        color: newColor,
        position: nextPosition,
        isDone: isDoneStatusName(newName),
      }),
    });
    if (!response.ok) {
      setError(await readError(response, t("statuses.createError")));
      setBusy(false);
      return;
    }
    const body: unknown = await response.json();
    if (!isWorkspaceStatus(body)) {
      setError(t("statuses.invalid"));
      setBusy(false);
      return;
    }
    const nextStatuses = [...orderedStatuses, body];
    setOrderedStatuses(nextStatuses);
    updateProjectStatuses(projectId, nextStatuses);
    setNewName("");
    setBusy(false);
  }

  const onMutate: MutateStatus = async (status, method, body) => {
    setError(null);
    const response = await fetch(
      statusItemUrl(workspaceId, projectId, status.id),
      body === null
        ? { method }
        : {
            method,
            headers: { "content-type": "application/json" },
            body: JSON.stringify(body),
          },
    );
    if (!response.ok) {
      setError(await readError(response, t("statuses.updateError")));

      return;
    }
    const responseBody: unknown = await response.json();
    if (!isWorkspaceStatus(responseBody)) {
      setError(t("statuses.invalid"));

      return;
    }
    const nextStatus = method === "DELETE" ? null : responseBody;
    const nextStatuses =
      nextStatus === null
        ? orderedStatuses.filter((item) => item.id !== status.id)
        : orderedStatuses.map((item) => (item.id === nextStatus.id ? nextStatus : item));
    setOrderedStatuses(nextStatuses);
    updateProjectStatuses(projectId, nextStatuses);
  };

  return (
    <StatusEditor
      orderedStatuses={orderedStatuses}
      persistOrder={persistOrder}
      onMutate={onMutate}
      newName={newName}
      newColor={newColor}
      setNewColor={setNewColor}
      setNewName={setNewName}
      busy={busy}
      error={error}
      createStatus={createStatus}
    />
  );
}

function statusCollectionUrl(workspaceId: string, projectId: string): string {
  return `/api/projects/${encodeURIComponent(projectId)}/statuses?workspaceId=${encodeURIComponent(workspaceId)}`;
}

function statusItemUrl(workspaceId: string, projectId: string, statusId: string): string {
  return `/api/projects/${encodeURIComponent(projectId)}/statuses/${encodeURIComponent(statusId)}?workspaceId=${encodeURIComponent(workspaceId)}`;
}

function statusReorderUrl(workspaceId: string, projectId: string): string {
  return `/api/projects/${encodeURIComponent(projectId)}/statuses/reorder?workspaceId=${encodeURIComponent(workspaceId)}`;
}

function isDoneStatusName(name: string): boolean {
  return ["done", "closed", "готово", "завершено"].includes(name.trim().toLocaleLowerCase("ru"));
}

async function readError(response: Response, fallback: string): Promise<string> {
  const value: unknown = await response.json();
  return typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
    ? value.error
    : fallback;
}

function isWorkspaceStatus(value: unknown): value is WorkspaceStatus {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "workspaceId" in value &&
    typeof value.workspaceId === "string" &&
    "projectId" in value &&
    typeof value.projectId === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "color" in value &&
    typeof value.color === "string" &&
    "position" in value &&
    typeof value.position === "string" &&
    "isDone" in value &&
    typeof value.isDone === "boolean" &&
    "createdAt" in value &&
    typeof value.createdAt === "string" &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string"
  );
}

function isWorkspaceStatusList(value: unknown): value is WorkspaceStatus[] {
  return Array.isArray(value) && value.every(isWorkspaceStatus);
}
