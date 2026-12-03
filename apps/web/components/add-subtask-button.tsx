"use client";

import type { AddTaskSubtasksInput, TaskSummary } from "@task/api-client";
import { Button, Flex, IconButton, Popover, Text, TextField } from "@task/ui";
import { Plus } from "lucide-react";
import { type FormEvent, type ReactNode, useState } from "react";
import { useI18n } from "../lib/i18n/i18n";
import { isTaskSummary } from "../lib/task-summary";
import { notifyWorkspaceDataChanged } from "../lib/use-workspace-data";
import { isApiFailure } from "../lib/workspace-contracts";

export function AddSubtaskButton({
  parent,
  portalContainer,
}: Readonly<{ parent: TaskSummary; portalContainer: HTMLElement | null }>): ReactNode {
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
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (saving) return;
        setError(null);
        setOpen(next);
      }}
    >
      <Popover.Trigger>
        <IconButton
          size="1"
          variant="ghost"
          aria-label={t("task.addSubtask")}
          title={t("task.addSubtask")}
        >
          <Plus size={16} />
        </IconButton>
      </Popover.Trigger>
      <Popover.Content
        container={portalContainer ?? undefined}
        align="end"
        aria-label={t("task.addSubtask")}
      >
        <form onSubmit={submit}>
          <Flex direction="column" gap="2">
            <TextField.Root
              autoFocus
              required
              aria-label={t("views.subtaskTitle")}
              placeholder={t("views.subtaskTitle")}
              value={title}
              disabled={saving}
              onChange={(event) => setTitle(event.currentTarget.value)}
            />
            <TextField.Root
              aria-label={t("task.component")}
              placeholder={t("task.component")}
              value={component}
              disabled={saving}
              onChange={(event) => setComponent(event.currentTarget.value)}
            />
            {error !== null && (
              <Text color="red" size="2" role="alert">
                {error}
              </Text>
            )}
            <Button type="submit" disabled={saving || !title.trim()}>
              {t("common.add")}
            </Button>
          </Flex>
        </form>
      </Popover.Content>
    </Popover.Root>
  );
}
