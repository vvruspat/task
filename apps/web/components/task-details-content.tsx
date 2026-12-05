"use client";

import type { TaskSummary } from "@task/api-client";
import type { TaskMutation } from "@task/ui";
import { TaskDetailsScreen } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { issueIdentifier } from "../lib/issue-url";
import { isTaskSummary } from "../lib/task-summary";
import { removeWorkspaceTask, updateWorkspaceTask } from "../lib/use-workspace-data";
import { canManageWorkspaceSettings, type WorkspaceBootstrap } from "../lib/workspace-contracts";
import { workspaceIssueHref } from "../lib/workspace-url";
import { AddSubtaskButton } from "./add-subtask-button";
import { GoogleDriveFolderAssignmentControl } from "./google-drive-folder-assignment";
import { TaskActivity } from "./task-activity";
import { TaskFiles } from "./task-files";
import { YandexDiskFolderAssignmentControl } from "./yandex-disk-folder-assignment";

export function TaskDetailsContent({
  data,
  identifier,
  portalContainer,
  task,
  onTaskDeleted,
  onTaskUpdated,
}: Readonly<{
  data: WorkspaceBootstrap | null;
  identifier: string;
  portalContainer?: HTMLElement | null;
  task: TaskSummary;
  onTaskDeleted?: (task: TaskSummary) => void;
  onTaskUpdated?: (task: TaskSummary) => void;
}>): ReactNode {
  const { t } = useI18n();
  const [currentTask, setCurrentTask] = useState(task);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  useEffect(() => {
    setCurrentTask(task);
  }, [task]);

  const mutate = async (mutation: TaskMutation): Promise<void> => {
    if (saving) return;
    setSaving(true);
    setMutationError(null);
    try {
      const response = await fetch(`/api/workspace/tasks/${currentTask.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...mutation,
          projectId: currentTask.projectId,
          workspaceId: currentTask.workspaceId,
        }),
      });
      const body: unknown = await response.json();
      if (!response.ok || !isTaskSummary(body)) {
        throw new Error(readMutationError(body, t("task.saveError")));
      }
      setCurrentTask(body);

      onTaskUpdated?.(body);
      updateWorkspaceTask(body);
    } catch (error: unknown) {
      setMutationError(error instanceof Error ? error.message : t("task.saveError"));
    } finally {
      setSaving(false);
    }
  };

  const deleteTask = async (): Promise<void> => {
    if (deleting) return;
    setDeleting(true);
    setMutationError(null);
    try {
      const query = new URLSearchParams({
        projectId: currentTask.projectId,
        workspaceId: currentTask.workspaceId,
      });
      const response = await fetch(`/api/workspace/tasks/${currentTask.id}?${query}`, {
        method: "DELETE",
      });
      const body: unknown = await response.json();
      if (!response.ok || !isTaskSummary(body)) {
        throw new Error(readMutationError(body, t("task.deleteError")));
      }
      removeWorkspaceTask(currentTask.id);
      setDeleteOpen(false);
      onTaskDeleted?.(body);
    } catch (error: unknown) {
      setMutationError(error instanceof Error ? error.message : t("task.deleteError"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <TaskDetailsScreen
      data={data}
      currentTask={currentTask}
      identifier={identifier}
      portalContainer={portalContainer}
      saving={saving}
      deleting={deleting}
      deleteOpen={deleteOpen}
      setDeleteOpen={setDeleteOpen}
      mutationError={mutationError}
      deleteTask={deleteTask}
      mutate={mutate}
      addSubtask={(components) => (
        <AddSubtaskButton
          componentOptions={components}
          key={currentTask.id}
          parent={currentTask}
          portalContainer={portalContainer ?? null}
        />
      )}
      folders={
        data !== null && canManageWorkspaceSettings(data.currentMember.role) ? (
          <>
            <GoogleDriveFolderAssignmentControl
              compact
              targetId={currentTask.id}
              targetType="task"
              workspaceId={currentTask.workspaceId}
            />
            <YandexDiskFolderAssignmentControl
              compact
              targetId={currentTask.id}
              targetType="task"
              workspaceId={currentTask.workspaceId}
            />
          </>
        ) : null
      }
      Link={Link}
      getIssueHref={(key, issue) =>
        workspaceIssueHref(data?.workspace.slug ?? "", key, issue.number, issue.title)
      }
      issueIdentifier={issueIdentifier}
    >
      <TaskFiles key={currentTask.id} task={currentTask} />
      <TaskActivity data={data} task={currentTask} />
    </TaskDetailsScreen>
  );
}

function readMutationError(value: unknown, fallback: string): string {
  return typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
    ? value.error
    : fallback;
}
