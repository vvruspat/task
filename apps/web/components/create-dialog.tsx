"use client";

import type { TaskSummary } from "@task/api-client";
import {
  CreateItemForm,
  type CreateKind,
  defaultStatusValue,
  noProjectValue,
  unassignedValue,
} from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { FormEvent, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { isTaskSummary } from "../lib/task-summary";
import { useWorkspaceData } from "../lib/use-workspace-data";
import type { WorkspaceBootstrap } from "../lib/workspace-contracts";
import {
  collectWorkspaceTaskOptions,
  isWorkspaceCreateContext,
  type WorkspaceCreateContext,
} from "../lib/workspace-create-context";
import { useWorkspaceOverlayStore } from "../lib/workspace-overlay-store";
import { useWorkspaceSelectionStore } from "../lib/workspace-selection-store";
import { resolveWorkspaceRouteProject, workspaceIssueHref } from "../lib/workspace-url";

export function CreateDialog(): ReactNode {
  const { t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const open = useWorkspaceOverlayStore((state) => state.createOpen);
  const setOpen = useWorkspaceOverlayStore((state) => state.setCreateOpen);
  const storedProjectId = useWorkspaceSelectionStore((state) => state.selectedProjectId);
  const setSelectedProjectId = useWorkspaceSelectionStore((state) => state.setSelectedProjectId);
  const { data, refresh } = useWorkspaceData();
  const workspaceId = data?.workspace.id ?? null;
  const selectedProjectId =
    data === null
      ? storedProjectId
      : (resolveWorkspaceRouteProject(
          pathname,
          searchParams.get("project"),
          storedProjectId,
          data.projects,
          data.views,
        )?.id ?? null);
  const [kind, setKind] = useState<CreateKind>("task");
  const [projectValue, setProjectValue] = useState(noProjectValue);
  const [statusValue, setStatusValue] = useState(defaultStatusValue);
  const [assigneeValue, setAssigneeValue] = useState(unassignedValue);
  const [component, setComponent] = useState<string | null>(null);
  const [labels, setLabels] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [contextError, setContextError] = useState<string | null>(null);
  const [createContext, setCreateContext] = useState<WorkspaceCreateContext | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const taskOptions = useMemo(() => {
    if (createContext?.components)
      return { components: createContext.components, labels: createContext.labels };
    const fallback = collectWorkspaceTaskOptions(
      data?.projectData.flatMap((project) => project.tasks) ?? [],
    );
    return { components: fallback.components, labels: createContext?.labels ?? fallback.labels };
  }, [createContext, data?.projectData]);
  const statusOptions = useMemo(
    () => getStatusOptions(data, projectValue, createContext),
    [createContext, data, projectValue],
  );
  const resolvedStatusValue = statusOptions.some((status) => status.id === statusValue)
    ? statusValue
    : getDefaultStatusFromOptions(statusOptions);
  const selectedStatus = statusOptions.find((status) => status.id === resolvedStatusValue);

  useEffect(() => {
    if (!open) return;
    const storedProjectExists =
      selectedProjectId !== null &&
      data?.projects.some((project) => project.id === selectedProjectId) === true;
    const nextProjectValue = storedProjectExists ? selectedProjectId : noProjectValue;
    setProjectValue(nextProjectValue);
    setStatusValue(getDefaultStatusValue(data, nextProjectValue, null));
    setError(null);
  }, [data, open, selectedProjectId]);

  useEffect(() => {
    if (!open || workspaceId === null) {
      setCreateContext(null);
      setContextError(null);
      return;
    }
    const controller = new AbortController();
    setContextError(null);
    void loadWorkspaceCreateContext(workspaceId, controller.signal, t("create.contextError"))
      .then(setCreateContext)
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setContextError(
            loadError instanceof Error ? loadError.message : t("create.contextError"),
          );
        }
      });
    return () => controller.abort();
  }, [open, t, workspaceId]);

  useEffect(() => {
    if (!open || createContext === null) return;
    setStatusValue((current) =>
      createContext.statuses.some((status) => status.id === current)
        ? current
        : getDefaultStatusValue(data, projectValue, createContext),
    );
  }, [createContext, data, open, projectValue]);

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const normalizedTitle = title.trim();
    if (data === null || normalizedTitle.length === 0) return;
    const projectId = projectValue === noProjectValue ? null : projectValue;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/workspace/create", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind,
          title: normalizedTitle,
          description,
          workspaceId: data.workspace.id,
          ...(kind === "task"
            ? {
                assigneeUserId: assigneeValue === unassignedValue ? null : assigneeValue,
                component,
                labels,
                projectId,
                statusId: resolvedStatusValue === defaultStatusValue ? null : resolvedStatusValue,
              }
            : {}),
        }),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        setError(readCreateError(body, t("create.error")));
        return;
      }
      const createdTask = kind === "task" ? readCreatedTask(body) : null;
      if (kind === "task" && createdTask === null) {
        setError(t("create.invalidTaskAddress"));
        return;
      }
      if (kind === "task" && projectId !== null) setSelectedProjectId(projectId);
      await refresh();
      setTitle("");
      setDescription("");
      setAssigneeValue(unassignedValue);
      setStatusValue(defaultStatusValue);
      setComponent(null);
      setLabels([]);
      setOpen(false);
      if (createdTask !== null) {
        router.push(
          workspaceIssueHref(
            data.workspace.slug,
            createdTask.projectKey,
            createdTask.number,
            createdTask.title,
          ),
        );
      }
    } catch {
      setError(t("create.error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CreateItemForm
      open={open}
      setOpen={setOpen}
      kind={kind}
      setKind={setKind}
      title={title}
      setTitle={setTitle}
      description={description}
      setDescription={setDescription}
      contextError={contextError}
      error={error}
      resolvedStatusValue={resolvedStatusValue}
      setStatusValue={setStatusValue}
      selectedStatus={selectedStatus}
      statusOptions={statusOptions}
      projectValue={projectValue}
      changeProject={(value) => {
        setProjectValue(value);
        setStatusValue(getDefaultStatusValue(data, value, createContext));
      }}
      projects={data?.projects ?? []}
      assigneeValue={assigneeValue}
      setAssigneeValue={setAssigneeValue}
      members={data?.workspace.members ?? []}
      labels={labels}
      setLabels={setLabels}
      workspaceLabels={taskOptions.labels}
      componentPicker={{
        value: component,
        options: taskOptions.components,
        onChange: setComponent,
      }}
      submitting={submitting}
      submit={submit}
    />
  );
}

function getStatusOptions(
  data: WorkspaceBootstrap | null,
  projectValue: string,
  createContext: WorkspaceCreateContext | null,
): WorkspaceBootstrap["statuses"] {
  if (data === null) return [];
  const projectId =
    projectValue === noProjectValue
      ? (createContext?.projectlessProjectId ??
        data.projectData.find((project) => project.projectless)?.projectId)
      : projectValue;
  if (projectId === undefined) return [];
  return (createContext?.statuses ?? data.statuses)
    .filter((status) => status.projectId === projectId)
    .sort((left, right) => Number(left.position) - Number(right.position));
}

function getDefaultStatusValue(
  data: WorkspaceBootstrap | null,
  projectValue: string,
  createContext: WorkspaceCreateContext | null,
): string {
  return getDefaultStatusFromOptions(getStatusOptions(data, projectValue, createContext));
}

function getDefaultStatusFromOptions(statuses: WorkspaceBootstrap["statuses"]): string {
  const backlog = statuses.find(
    (status) => status.name.trim().toLocaleLowerCase("ru") === "backlog",
  );
  return backlog?.id ?? statuses.at(0)?.id ?? defaultStatusValue;
}

function readCreateError(value: unknown, fallback: string): string {
  return typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
    ? value.error
    : fallback;
}

async function loadWorkspaceCreateContext(
  workspaceId: string,
  signal: AbortSignal,
  fallbackError: string,
): Promise<WorkspaceCreateContext> {
  const response = await fetch(
    `/api/workspace/create-context?workspaceId=${encodeURIComponent(workspaceId)}`,
    { cache: "no-store", signal },
  );
  const value: unknown = await response.json();
  if (!response.ok) throw new Error(readCreateError(value, fallbackError));
  if (!isWorkspaceCreateContext(value)) throw new Error(fallbackError);
  return value;
}

function readCreatedTask(value: unknown): (TaskSummary & { projectKey: string }) | null {
  return isTaskSummary(value) &&
    "projectKey" in value &&
    typeof value.projectKey === "string" &&
    value.projectKey.length > 0
    ? { ...value, projectKey: value.projectKey }
    : null;
}
