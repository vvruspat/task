"use client";

import type { TaskSummary, UpdateTaskInput } from "@task/api-client";
import {
  AlertDialog,
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Heading,
  Popover,
  Select,
  Separator,
  Text,
  TextField,
} from "@task/ui";
import {
  Boxes,
  CalendarDays,
  Check,
  FolderKanban,
  FolderOpen,
  GitBranch,
  Tags,
  Trash2,
  UserRound,
  Workflow,
  X,
} from "lucide-react";
import Link from "next/link";
import type { KeyboardEvent, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n/i18n";
import { issueIdentifier } from "../lib/issue-url";
import { readTaskLabels } from "../lib/task-labels";
import { isTaskSummary } from "../lib/task-summary";
import { removeWorkspaceTask, updateWorkspaceTask } from "../lib/use-workspace-data";
import { canManageWorkspaceSettings, type WorkspaceBootstrap } from "../lib/workspace-contracts";
import { workspaceIssueHref } from "../lib/workspace-url";
import { AddSubtaskButton } from "./add-subtask-button";
import { GoogleDriveFolderAssignmentControl } from "./google-drive-folder-assignment";
import { MarkdownDescriptionEditor } from "./markdown-description-editor";
import { TaskActivity } from "./task-activity";
import { TaskFiles } from "./task-files";
import { TaskStatusIndicator } from "./task-status-indicator";
import { YandexDiskFolderAssignmentControl } from "./yandex-disk-folder-assignment";

type EditableTextField = "component" | "due-date" | "title";

type TaskMutation =
  | (UpdateTaskInput & { operation: "details" })
  | { operation: "status"; statusId: string | null }
  | { operation: "assignee"; assigneeUserId: string | null }
  | { operation: "due-date"; dueAt: string | null };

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
  const { locale, t } = useI18n();
  const [currentTask, setCurrentTask] = useState(task);
  const [editing, setEditing] = useState<EditableTextField | null>(null);
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(formatDateInput(task.dueAt));
  const [labelQuery, setLabelQuery] = useState("");
  const [labelsOpen, setLabelsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  useEffect(() => {
    setCurrentTask(task);
    setTitle(task.title);
    setDueDate(formatDateInput(task.dueAt));
  }, [task]);

  const project = data?.projects.find((item) => item.id === currentTask.projectId);
  const projectContext = data?.projectData.find((item) => item.projectId === currentTask.projectId);
  const projectStatuses =
    data?.statuses.filter((item) => item.projectId === currentTask.projectId) ?? [];
  const status = projectStatuses.find((item) => item.id === currentTask.statusId);
  const sourceTemplate = data?.taskSkills.find((item) => item.id === currentTask.sourceSkillId);
  const projectTasks = useMemo(
    () => data?.projectData.find((item) => item.projectId === currentTask.projectId)?.tasks ?? [],
    [currentTask.projectId, data?.projectData],
  );
  const projectKey = project?.key ?? projectContext?.projectKey;
  const canEdit = data !== null && data.currentMember.role !== "guest";
  const parentTask = projectTasks.find((item) => item.id === currentTask.parentTaskId);
  const subtasks = projectTasks.filter((item) => item.parentTaskId === currentTask.id);
  const descendantCount = countTaskDescendants(projectTasks, currentTask.id);
  const workspaceLabels = useMemo(() => collectWorkspaceLabels(data, locale), [data, locale]);
  const selectedLabels = readTaskLabels(currentTask);
  const filteredLabels = workspaceLabels.filter((label) =>
    label.toLocaleLowerCase(locale).includes(labelQuery.trim().toLocaleLowerCase(locale)),
  );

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
      setTitle(body.title);
      setDueDate(formatDateInput(body.dueAt));
      onTaskUpdated?.(body);
      updateWorkspaceTask(body);
    } catch (error: unknown) {
      setMutationError(error instanceof Error ? error.message : t("task.saveError"));
    } finally {
      setSaving(false);
    }
  };

  const saveTitle = async (): Promise<void> => {
    const nextTitle = title.trim();
    setEditing(null);
    if (nextTitle.length === 0) {
      setTitle(currentTask.title);
      return;
    }
    if (nextTitle !== currentTask.title) await mutate({ operation: "details", title: nextTitle });
  };
  const updateLabels = async (nextLabels: string[]): Promise<void> => {
    if (sameStrings(nextLabels, selectedLabels)) return;
    await mutate({
      metadata: { ...currentTask.metadata, labels: nextLabels },
      operation: "details",
    });
  };
  const toggleLabel = async (label: string): Promise<void> => {
    const nextLabels = selectedLabels.some((selected) => sameLabel(selected, label))
      ? selectedLabels.filter((selected) => !sameLabel(selected, label))
      : [...selectedLabels, label];
    await updateLabels(nextLabels);
  };
  const createLabel = async (): Promise<void> => {
    const nextLabel = labelQuery.trim();
    if (nextLabel.length === 0) return;
    const existingLabel = workspaceLabels.find((label) => sameLabel(label, nextLabel));
    const label = existingLabel ?? nextLabel;
    if (!selectedLabels.some((selected) => sameLabel(selected, label))) {
      await updateLabels([...selectedLabels, label]);
    }
    setLabelQuery("");
  };
  const saveDueDate = async (): Promise<void> => {
    setEditing(null);
    const nextDueAt = dueDate.length === 0 ? null : `${dueDate}T00:00:00.000Z`;
    if (nextDueAt !== currentTask.dueAt) await mutate({ dueAt: nextDueAt, operation: "due-date" });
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
    <Flex className="issue-details-content" direction="column" gap="4">
      <Card className="issue-summary-card">
        <Flex className="issue-page" gap="8" align="start">
          <Box className="issue-main">
            <Text size="2" color="gray">
              {identifier}
            </Text>
            <Heading as="h1" size="7">
              {editing === "title" ? (
                <TextField.Root
                  autoFocus
                  className="issue-title-input"
                  disabled={saving}
                  value={title}
                  onBlur={() => void saveTitle()}
                  onChange={(event) => setTitle(event.target.value)}
                  onKeyDown={blurOnEnter}
                />
              ) : (
                <button
                  className="inline-edit issue-title-trigger"
                  type="button"
                  onClick={() => setEditing("title")}
                >
                  {currentTask.title}
                </button>
              )}
            </Heading>
            <MarkdownDescriptionEditor
              ariaLabel={t("task.editDescription")}
              className="issue-description"
              emptyText={t("task.noDescription")}
              value={currentTask.description ?? null}
              onSave={(nextDescription) =>
                mutate({ description: nextDescription, operation: "details" })
              }
            />

            {(canEdit || subtasks.length > 0) && data !== null && projectKey !== undefined && (
              <Box className="issue-subtasks">
                <Separator size="4" />
                <Flex align="center" justify="between">
                  <Text size="2" weight="bold">
                    {t("task.subtasks")}
                  </Text>
                  <Flex gap="2" align="center">
                    <Badge color="gray">{subtasks.length}</Badge>
                    {canEdit && (
                      <AddSubtaskButton
                        key={currentTask.id}
                        parent={currentTask}
                        portalContainer={portalContainer ?? null}
                      />
                    )}
                  </Flex>
                </Flex>
                <Flex direction="column" gap="1">
                  {subtasks.map((subtask) => {
                    const subtaskStatus = projectStatuses.find(
                      (item) => item.id === subtask.statusId,
                    );
                    return (
                      <Link
                        className="issue-subtask-link"
                        href={workspaceIssueHref(
                          data.workspace.slug,
                          projectKey,
                          subtask.number,
                          subtask.title,
                        )}
                        key={subtask.id}
                      >
                        <TaskStatusIndicator color={subtaskStatus?.color} size="sm" />
                        <span className="issue-subtask-title">{subtask.title}</span>
                        <small>{issueIdentifier(projectKey, subtask.number)}</small>
                      </Link>
                    );
                  })}
                </Flex>
              </Box>
            )}
          </Box>

          <Box className="issue-properties">
            <Text size="2" weight="bold">
              {t("task.properties")}
            </Text>
            <Separator size="4" />
            <Property
              icon={<TaskStatusIndicator color={status?.color} size="md" />}
              label={t("common.status")}
            >
              <Select.Root
                disabled={saving || data === null}
                value={currentTask.statusId ?? projectStatuses[0]?.id ?? "none"}
                onValueChange={(statusId) =>
                  void mutate({
                    operation: "status",
                    statusId,
                  })
                }
              >
                <Select.Trigger className="inline-property-select" variant="ghost" />
                <Select.Content container={portalContainer ?? undefined}>
                  {projectStatuses.map((item) => (
                    <Select.Item key={item.id} value={item.id}>
                      <span className="task-status-label">
                        <TaskStatusIndicator color={item.color} size="xs" /> {item.name}
                      </span>
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
            </Property>
            <Property icon={<UserRound size={15} />} label={t("task.assignee")}>
              <Select.Root
                disabled={saving || data === null}
                value={currentTask.assigneeUserId ?? "none"}
                onValueChange={(assigneeUserId) =>
                  void mutate({
                    assigneeUserId: assigneeUserId === "none" ? null : assigneeUserId,
                    operation: "assignee",
                  })
                }
              >
                <Select.Trigger className="inline-property-select" variant="ghost" />
                <Select.Content container={portalContainer ?? undefined}>
                  <Select.Item value="none">{t("common.notAssigned")}</Select.Item>
                  {data?.workspace.members.map((member) => (
                    <Select.Item key={member.userId} value={member.userId}>
                      {member.displayName}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
            </Property>
            <Property icon={<CalendarDays size={15} />} label={t("workspace.dueDate")}>
              {editing === "due-date" ? (
                <TextField.Root
                  autoFocus
                  className="inline-property-input"
                  disabled={saving}
                  type="date"
                  value={dueDate}
                  onBlur={() => void saveDueDate()}
                  onChange={(event) => setDueDate(event.target.value)}
                  onKeyDown={blurOnEnter}
                />
              ) : (
                <button
                  className="inline-edit inline-property-trigger"
                  type="button"
                  onClick={() => setEditing("due-date")}
                >
                  {formatDateLabel(currentTask.dueAt, locale, t("task.addDueDate"))}
                </button>
              )}
            </Property>
            <Property icon={<Boxes size={15} />} label={t("task.component")}>
              {editing === "component" ? (
                <TextField.Root
                  autoFocus
                  aria-label={t("task.component")}
                  defaultValue={currentTask.component ?? ""}
                  disabled={saving}
                  onKeyDown={blurOnEnter}
                  onBlur={(event) => {
                    const component = event.currentTarget.value.trim() || null;
                    setEditing(null);
                    if (component !== (currentTask.component ?? null))
                      void mutate({ operation: "details", component });
                  }}
                />
              ) : (
                <button
                  className="inline-edit inline-property-trigger"
                  type="button"
                  disabled={!canEdit || saving}
                  onClick={() => setEditing("component")}
                >
                  {currentTask.component ?? t("task.noComponent")}
                </button>
              )}
            </Property>
            <Property icon={<Tags size={15} />} label={t("task.labels")}>
              <Popover.Root
                open={labelsOpen}
                onOpenChange={(open) => {
                  setLabelsOpen(open);
                  if (!open) setLabelQuery("");
                }}
              >
                <Popover.Trigger>
                  <button className="label-autocomplete-trigger" type="button">
                    {selectedLabels.length === 0 ? (
                      <span>{t("task.addLabels")}</span>
                    ) : (
                      selectedLabels.map((label) => <Badge key={label}>{label}</Badge>)
                    )}
                  </button>
                </Popover.Trigger>
                <Popover.Content
                  align="end"
                  className="label-autocomplete"
                  container={portalContainer ?? undefined}
                  sideOffset={6}
                >
                  <TextField.Root
                    autoFocus
                    disabled={saving}
                    placeholder={t("task.findOrCreateLabel")}
                    value={labelQuery}
                    onChange={(event) => setLabelQuery(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return;
                      event.preventDefault();
                      void createLabel();
                    }}
                  />
                  {selectedLabels.length > 0 && (
                    <Flex className="selected-labels" gap="1" wrap="wrap">
                      {selectedLabels.map((label) => (
                        <button
                          aria-label={t("task.removeLabel", { label })}
                          disabled={saving}
                          key={label}
                          type="button"
                          onClick={() => void toggleLabel(label)}
                        >
                          <Badge>
                            {label}
                            <X size={11} />
                          </Badge>
                        </button>
                      ))}
                    </Flex>
                  )}
                  <div className="label-options">
                    {filteredLabels.map((label) => {
                      const selected = selectedLabels.some((item) => sameLabel(item, label));
                      return (
                        <button
                          disabled={saving}
                          key={label}
                          type="button"
                          onClick={() => void toggleLabel(label)}
                        >
                          <span>{label}</span>
                          {selected && <Check size={14} />}
                        </button>
                      );
                    })}
                    {canCreateLabel(labelQuery, workspaceLabels) && (
                      <button disabled={saving} type="button" onClick={() => void createLabel()}>
                        <span>{t("task.createLabel", { name: labelQuery.trim() })}</span>
                        <kbd>Enter</kbd>
                      </button>
                    )}
                    {filteredLabels.length === 0 &&
                      !canCreateLabel(labelQuery, workspaceLabels) && (
                        <Text size="1" color="gray">
                          {t("task.noMatchingLabels")}
                        </Text>
                      )}
                  </div>
                </Popover.Content>
              </Popover.Root>
            </Property>
            <Property icon={<FolderKanban size={15} />} label={t("common.project")}>
              <Text size="2" weight="medium">
                {projectContext?.projectless === true
                  ? t("create.noProject")
                  : (project?.title ?? t("task.unknownProject"))}
              </Text>
            </Property>
            {data !== null && canManageWorkspaceSettings(data.currentMember.role) && (
              <Property icon={<FolderOpen size={15} />} label={t("integrations.taskFolder")}>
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
              </Property>
            )}
            {parentTask !== undefined && data !== null && project !== undefined && (
              <Property icon={<GitBranch size={15} />} label={t("task.parent")}>
                <Link
                  className="issue-property-link"
                  href={workspaceIssueHref(
                    data.workspace.slug,
                    project.key,
                    parentTask.number,
                    parentTask.title,
                  )}
                >
                  {issueIdentifier(project.key, parentTask.number)} · {parentTask.title}
                </Link>
              </Property>
            )}
            {sourceTemplate !== undefined && (
              <Property icon={<Workflow size={15} />} label={t("common.template")}>
                <Text size="2" weight="medium">
                  {sourceTemplate.name}
                </Text>
              </Property>
            )}
            {currentTask.parentTaskId !== null && currentTask.parentTaskId !== undefined && (
              <Badge color="gray" variant="soft">
                {t("task.subtask")}
              </Badge>
            )}
            {saving && (
              <Text size="1" color="gray">
                {t("common.saving")}
              </Text>
            )}
            {mutationError !== null && (
              <Text size="1" color="red">
                {mutationError}
              </Text>
            )}
            <AlertDialog.Root
              open={deleteOpen}
              onOpenChange={(open) => {
                if (!deleting) setDeleteOpen(open);
              }}
            >
              <AlertDialog.Trigger>
                <Button className="task-delete-action" color="red" variant="soft">
                  <Trash2 size={14} /> {t("task.delete")}
                </Button>
              </AlertDialog.Trigger>
              <AlertDialog.Content container={portalContainer ?? undefined} maxWidth="440px">
                <AlertDialog.Title>
                  {t("task.deleteConfirm", { name: currentTask.title })}
                </AlertDialog.Title>
                <AlertDialog.Description size="2">
                  {descendantCount === 0
                    ? t("task.deleteHint")
                    : t("task.deleteWithSubtasksHint", { count: descendantCount })}
                </AlertDialog.Description>
                <Flex justify="end" gap="2" mt="4">
                  <AlertDialog.Cancel>
                    <Button color="gray" disabled={deleting} variant="soft">
                      {t("common.cancel")}
                    </Button>
                  </AlertDialog.Cancel>
                  <Button color="red" disabled={deleting} onClick={() => void deleteTask()}>
                    {deleting ? t("task.deleting") : t("task.delete")}
                  </Button>
                </Flex>
              </AlertDialog.Content>
            </AlertDialog.Root>
          </Box>
        </Flex>
      </Card>
      <TaskFiles task={currentTask} />
      <TaskActivity data={data} task={currentTask} />
    </Flex>
  );
}

function Property({
  children,
  icon,
  label,
}: Readonly<{ children: ReactNode; icon: ReactNode; label: string }>): ReactNode {
  return (
    <Flex className="issue-property" gap="3" align="center">
      {icon}
      <Text size="2" color="gray">
        {label}
      </Text>
      <Box className="issue-property-value">{children}</Box>
    </Flex>
  );
}

function collectWorkspaceLabels(data: WorkspaceBootstrap | null, locale: "en" | "ru"): string[] {
  if (data === null) return [];
  const labels = data.projectData.flatMap((project) =>
    project.tasks.flatMap((task) => readTaskLabels(task)),
  );
  const uniqueLabels = new Map<string, string>();
  for (const label of labels) {
    const key = label.toLocaleLowerCase(locale);
    if (!uniqueLabels.has(key)) uniqueLabels.set(key, label);
  }
  return [...uniqueLabels.values()].sort((left, right) => left.localeCompare(right, locale));
}

function canCreateLabel(query: string, workspaceLabels: string[]): boolean {
  const label = query.trim();
  return label.length > 0 && !workspaceLabels.some((existing) => sameLabel(existing, label));
}

function sameLabel(left: string, right: string): boolean {
  return left.localeCompare(right, "ru", { sensitivity: "accent" }) === 0;
}

function sameStrings(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function countTaskDescendants(tasks: readonly TaskSummary[], parentTaskId: string): number {
  const hierarchyIds = new Set([parentTaskId]);
  let previousSize = 0;
  while (hierarchyIds.size !== previousSize) {
    previousSize = hierarchyIds.size;
    for (const task of tasks) {
      if (typeof task.parentTaskId === "string" && hierarchyIds.has(task.parentTaskId)) {
        hierarchyIds.add(task.id);
      }
    }
  }
  return hierarchyIds.size - 1;
}

function formatDateInput(value: string | null | undefined): string {
  return value?.slice(0, 10) ?? "";
}

function formatDateLabel(
  value: string | null | undefined,
  locale: "en" | "ru",
  empty: string,
): string {
  return value === null || value === undefined
    ? empty
    : new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", year: "numeric" }).format(
        new Date(value),
      );
}

function blurOnEnter(event: KeyboardEvent<HTMLInputElement>): void {
  if (event.key === "Enter") event.currentTarget.blur();
}

function readMutationError(value: unknown, fallback: string): string {
  return typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
    ? value.error
    : fallback;
}
