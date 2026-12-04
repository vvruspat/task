"use client";

import type { AddTaskSubtasksInput, TaskSummary } from "@task/api-client";
import { SubtaskForm } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { type FormEvent, type ReactNode, useState } from "react";
import { isTaskSummary } from "../lib/task-summary";
import { notifyWorkspaceDataChanged } from "../lib/use-workspace-data";
import { isApiFailure } from "../lib/workspace-contracts";

export function AddSubtaskButton({
  parent,
  componentOptions,
  portalContainer,
}: Readonly<{
  componentOptions: readonly string[];
  parent: TaskSummary;
  portalContainer: HTMLElement | null;
}>): ReactNode {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [component, setComponent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (saving || !title.trim()) return;
    setSaving(true);
    setError(null);
    const query = new URLSearchParams({
      workspaceId: parent.workspaceId,
      projectId: parent.projectId,
    });
    try {
      const body: Pick<AddTaskSubtasksInput["subtasks"][number], "title" | "component"> = {
        title: title.trim(),
        component: component.trim() || null,
      };
      const response = await fetch(`/api/workspace/tasks/${parent.id}/subtasks?${query}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const result: unknown = await response.json();
      if (
        !response.ok ||
        !Array.isArray(result) ||
        result.length !== 1 ||
        !isTaskSummary(result[0])
      ) {
        setError(isApiFailure(result) ? result.error : t("task.subtaskCreateError"));
        return;
      }
      notifyWorkspaceDataChanged();
      setTitle("");
      setComponent("");
      setOpen(false);
    } catch {
      setError(t("task.subtaskCreateError"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SubtaskForm
      open={open}
      onOpenChange={(next) => {
        if (saving) return;
        setError(null);
        setOpen(next);
      }}
      portalContainer={portalContainer}
      saving={saving}
      title={title}
      setTitle={setTitle}
      componentOptions={componentOptions}
      component={component}
      setComponent={setComponent}
      error={error}
      submit={submit}
    />
  );
}
