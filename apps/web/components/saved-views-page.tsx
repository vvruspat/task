"use client";

import { isValueGrouping, type SavedView } from "@task/api-client";
import { DetailsDrawer, IconButton, MessagePanel, SavedViewsScreen } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import type { MoveBoardTask, TaskWithProject, UpdateCardTask } from "@task/ui/saved-views";
import { matrixRowOptions } from "@task/ui/saved-views";
import {
  activeViewFilters,
  buildSubtaskMatrix,
  filterTaskHierarchy,
  groupTasksByValue,
  type MatrixChoices,
  matchesFilters,
  resolveProjectStatusId,
  sortTasks,
  type SavedViewDraft as ViewDraft,
} from "@task/ui/view-models";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { localizeWorkspaceError } from "../lib/i18n/errors";
import { issueIdentifier } from "../lib/issue-url";
import { isTaskSummary } from "../lib/task-summary";
import {
  updateWorkspaceData,
  updateWorkspaceTask,
  useWorkspaceData,
} from "../lib/use-workspace-data";
import type { WorkspaceBootstrap } from "../lib/workspace-contracts";
import { useWorkspaceOverlayStore } from "../lib/workspace-overlay-store";
import {
  defaultWorkspaceView,
  savedViewProjectId,
  workspaceIssueHref,
  workspacePageHref,
  workspaceViewHref,
} from "../lib/workspace-url";
import { TaskDetailsContent } from "./task-details-content";

type TaskBoardOverride = { statusId: string | null; position: string };
export function SavedViewsPage({ viewSlug }: Readonly<{ viewSlug?: string }>): ReactNode {
  const { t } = useI18n();
  const { data, error, loading, refresh } = useWorkspaceData();
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryProjectId = searchParams.get("project");
  const queryViewId = searchParams.get("view");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ViewDraft | null>(null);
  const createOpen = useWorkspaceOverlayStore((state) => state.createViewOpen);
  const setCreateOpen = useWorkspaceOverlayStore((state) => state.setCreateViewOpen);
  const [saveAsOpen, setSaveAsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [taskOverrides, setTaskOverrides] = useState<Record<string, TaskBoardOverride>>({});
  const [movingTaskId, setMovingTaskId] = useState<string | null>(null);
  const [previewTaskId, setPreviewTaskId] = useState<string | null>(null);
  const selected =
    data?.views.find((view) => view.slug === viewSlug) ??
    data?.views.find((view) => view.id === queryViewId) ??
    data?.views.find((view) => view.id === selectedId) ??
    defaultWorkspaceView(data?.views ?? []);
  const matrix = useMemo(() => {
    if (draft?.layout !== "matrix" || data === null) return null;
    const allTasks = collectWorkspaceTasks(data, draft.projectId ?? null, taskOverrides);
    const filters = activeViewFilters(draft);
    const matchingHierarchy = filterTaskHierarchy(allTasks, (task) =>
      matchesFilters(task, filters, data),
    );
    const roots = sortTasks(
      matchingHierarchy.filter(
        (task) => task.parentTaskId === null || task.parentTaskId === undefined,
      ),
      draft.settings,
      data,
    );
    const subtasks = matchingHierarchy.filter((task) => task.parentTaskId != null);
    return buildSubtaskMatrix([...roots, ...subtasks], draft.settings);
  }, [data, draft, taskOverrides]);

  const visibleTasks = useMemo(
    () =>
      data === null || draft === null || draft.layout === "matrix"
        ? []
        : collectTasks(data, draft, taskOverrides),
    [data, draft, taskOverrides],
  );
  const groupChoices = useMemo((): MatrixChoices => {
    if (matrix !== null) return matrix.choices;
    const choices: MatrixChoices = { component: [], label: [], title: [] };
    if (draft === null) return choices;
    for (const field of new Set([draft.settings.grouping, draft.settings.subGrouping])) {
      if (isValueGrouping(field))
        choices[field] = groupTasksByValue(
          visibleTasks,
          field,
          draft.settings.matrixGroupOrder?.[field],
        ).filter((group) => group.title !== null);
    }
    return choices;
  }, [matrix, draft, visibleTasks]);

  const previewTask = useMemo(() => {
    if (data === null || previewTaskId === null) return null;
    return (
      collectWorkspaceTasks(data, null, taskOverrides).find((task) => task.id === previewTaskId) ??
      null
    );
  }, [data, previewTaskId, taskOverrides]);

  useEffect(() => {
    if (selected !== undefined && (draft === null || selected.id !== selectedId)) {
      setSelectedId(selected.id);
      setDraft(toDraft(selected));
    }
  }, [selected, selectedId, draft]);

  if (loading) return <MessagePanel text={t("views.loading")} />;
  if (error !== null || data === null)
    return (
      <MessagePanel
        title={t("views.loadError")}
        text={localizeWorkspaceError(error, t, "views.backendError")}
        action={{ label: t("common.retry"), onClick: () => void refresh() }}
      />
    );

  const createView = async (input: ViewDraft): Promise<boolean> => {
    setSaving(true);
    setMutationError(null);
    try {
      const response = await fetch(
        `/api/views?workspaceId=${encodeURIComponent(data.workspace.id)}`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(input),
        },
      );
      const result: unknown = await response.json();
      if (!response.ok || !isSavedView(result)) {
        setMutationError(readError(result, t("views.createError")));
        return false;
      }
      updateWorkspaceData((current) => ({ ...current, views: [...current.views, result] }));
      setSelectedId(result.id);
      setDraft(toDraft(result));
      router.replace(workspaceViewHref(data.workspace.slug, result.slug));
      return true;
    } catch (createError: unknown) {
      setMutationError(createError instanceof Error ? createError.message : t("views.createError"));
      return false;
    } finally {
      setSaving(false);
    }
  };
  const saveView = async (): Promise<void> => {
    if (selected === undefined || draft === null) return;
    setSaving(true);
    setMutationError(null);
    const response = await fetch(
      `/api/views/${selected.id}?workspaceId=${encodeURIComponent(data.workspace.id)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(draft),
      },
    );
    const result: unknown = await response.json();
    if (!response.ok || !isSavedView(result)) {
      setMutationError(readError(result, t("views.saveError")));
      setSaving(false);
      return;
    }
    updateWorkspaceData((current) => ({
      ...current,
      views: current.views.map((view) => (view.id === result.id ? result : view)),
    }));
    setDraft(toDraft(result));
    setSaving(false);
  };
  const setDefaultView = async (): Promise<void> => {
    if (selected === undefined || selected.isDefault) return;
    setSaving(true);
    setMutationError(null);
    try {
      const response = await fetch(
        `/api/views/${selected.id}/default?workspaceId=${encodeURIComponent(data.workspace.id)}`,
        { method: "PUT" },
      );
      const result: unknown = await response.json();
      if (!response.ok || !isSavedView(result) || !result.isDefault) {
        setMutationError(readError(result, t("views.defaultError")));
        return;
      }
      const projectId = savedViewProjectId(result);
      updateWorkspaceData((current) =>
        current.workspace.id !== result.workspaceId
          ? current
          : {
              ...current,
              views: current.views.map((view) => {
                if (view.id === result.id) return result;
                return view.isDefault && savedViewProjectId(view) === projectId
                  ? { ...view, isDefault: false }
                  : view;
              }),
            },
      );
    } catch {
      setMutationError(t("views.defaultError"));
    } finally {
      setSaving(false);
    }
  };
  const deleteView = async (): Promise<void> => {
    if (selected === undefined) return;
    setSaving(true);
    setMutationError(null);
    const response = await fetch(
      `/api/views/${selected.id}?workspaceId=${encodeURIComponent(data.workspace.id)}`,
      {
        method: "DELETE",
      },
    );
    if (!response.ok) {
      const result: unknown = await response.json();
      setMutationError(readError(result, t("views.deleteError")));
      setSaving(false);
      return;
    }
    setSelectedId(null);
    setDraft(null);
    updateWorkspaceData((current) => ({
      ...current,
      views: current.views.filter((view) => view.id !== selected.id),
    }));
    const nextView = defaultWorkspaceView(data.views.filter((view) => view.id !== selected.id));
    const queryProject = data.projects.find(
      (project) => project.id === queryProjectId || project.slug === queryProjectId,
    );
    router.replace(
      nextView === undefined
        ? workspacePageHref(data.workspace.slug, "views", {
            projectSlug: queryProject?.slug ?? null,
          })
        : workspaceViewHref(data.workspace.slug, nextView.slug),
    );
    setSaving(false);
  };
  const moveBoardTask: MoveBoardTask = async (task, targetStatusKey, targetTasks) => {
    const targetStatusId = resolveProjectStatusId(task.projectId, targetStatusKey, data.statuses);
    if (targetStatusId === undefined) {
      setMutationError(t("views.missingColumnStatus", { project: task.projectTitle }));
      return;
    }
    const nextPosition = String(
      targetTasks
        .filter((targetTask) => targetTask.id !== task.id)
        .reduce((maximum, targetTask) => {
          const position = Number(taskOverrides[targetTask.id]?.position ?? targetTask.position);
          return Number.isFinite(position) ? Math.max(maximum, position) : maximum;
        }, 0) + 1000,
    );

    setMutationError(null);
    setMovingTaskId(task.id);
    setTaskOverrides((current) => ({
      ...current,
      [task.id]: { statusId: targetStatusId, position: nextPosition },
    }));

    try {
      const response = await fetch(`/api/workspace/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          workspaceId: data.workspace.id,
          projectId: task.projectId,
          statusId: targetStatusId,
          position: nextPosition,
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok || !isTaskSummary(result)) {
        setMutationError(readError(result, t("views.moveError")));
        setTaskOverrides((current) => withoutTaskOverride(current, task.id));
        return;
      }
      updateWorkspaceTask(result);
      setTaskOverrides((current) => withoutTaskOverride(current, task.id));
    } catch (moveError: unknown) {
      setMutationError(moveError instanceof Error ? moveError.message : t("views.moveError"));
      setTaskOverrides((current) => withoutTaskOverride(current, task.id));
    } finally {
      setMovingTaskId(null);
    }
  };
  const updateCardTask: UpdateCardTask = async (task, update) => {
    setMutationError(null);
    try {
      const response = await fetch(`/api/workspace/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          workspaceId: data.workspace.id,
          projectId: task.projectId,
          ...update,
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok || !isTaskSummary(result)) {
        setMutationError(readError(result, t("views.updateTaskError")));
        return;
      }
      updateWorkspaceTask(result);
    } catch (updateError: unknown) {
      setMutationError(
        updateError instanceof Error ? updateError.message : t("views.updateTaskError"),
      );
    }
  };

  const canManageSelected =
    selected !== undefined && selected.userId === data.currentMember.userId && !selected.system;
  const hasChanges =
    canManageSelected &&
    selected !== undefined &&
    draft !== null &&
    !viewDraftEquals(draft, selected);

  return (
    <SavedViewsScreen
      data={data}
      selected={selected}
      draft={draft}
      canManageSelected={canManageSelected}
      setDraft={setDraft}
      hasChanges={hasChanges}
      saving={saving}
      saveView={saveView}
      saveAsOpen={saveAsOpen}
      setSaveAsOpen={setSaveAsOpen}
      setDefaultView={setDefaultView}
      deleteView={deleteView}
      mutationError={mutationError}
      groupChoices={groupChoices}
      matrix={matrix}
      visibleTasks={visibleTasks}
      movingTaskId={movingTaskId}
      moveBoardTask={moveBoardTask}
      updateCardTask={updateCardTask}
      previewTaskId={previewTask?.id ?? null}
      setPreviewTaskId={setPreviewTaskId}
      createOpen={createOpen}
      setCreateOpen={setCreateOpen}
      createView={createView}
      drawer={
        <TaskDetailsDrawer data={data} task={previewTask} onClose={() => setPreviewTaskId(null)} />
      }
      renderIssueLink={(task) => (
        <Link
          className="issue-identifier-link"
          href={workspaceIssueHref(data.workspace.slug, task.projectKey, task.number, task.title)}
          aria-label={t("views.openIssuePage", {
            identifier: issueIdentifier(task.projectKey, task.number),
          })}
          onClick={(event) => event.stopPropagation()}
        >
          {issueIdentifier(task.projectKey, task.number)}
          <ExternalLink size={11} />
        </Link>
      )}
    />
  );
}

function TaskDetailsDrawer({
  data,
  task,
  onClose,
}: Readonly<{
  data: WorkspaceBootstrap;
  task: TaskWithProject | null;
  onClose: () => void;
}>): ReactNode {
  const { t } = useI18n();
  const identifier =
    task === null ? t("common.task") : issueIdentifier(task.projectKey, task.number);
  const href =
    task === null
      ? null
      : workspaceIssueHref(data.workspace.slug, task.projectKey, task.number, task.title);

  return (
    <DetailsDrawer
      open={task !== null}
      title={identifier}
      description={t("views.taskPreview")}
      closeLabel={t("views.closeTask")}
      onClose={onClose}
      action={
        href !== null && (
          <IconButton asChild variant="ghost" color="gray">
            <Link href={href} aria-label={t("views.openTaskPage")}>
              <ExternalLink size={17} />
            </Link>
          </IconButton>
        )
      }
    >
      {(portalContainer) =>
        task === null ? null : (
          <TaskDetailsContent
            data={data}
            identifier={identifier}
            portalContainer={portalContainer}
            task={task}
            onTaskDeleted={onClose}
          />
        )
      }
    </DetailsDrawer>
  );
}

function collectTasks(
  data: WorkspaceBootstrap,
  draft: ViewDraft,
  taskOverrides: Record<string, TaskBoardOverride>,
): TaskWithProject[] {
  const activeFilters = activeViewFilters(draft);
  const tasks = filterTaskHierarchy(
    collectWorkspaceTasks(data, draft.projectId ?? null, taskOverrides),
    (task) => matchesFilters(task, activeFilters, data),
  ).filter(
    (task) =>
      draft.settings.showSubtasks || task.parentTaskId === null || task.parentTaskId === undefined,
  );
  return sortTasks(tasks, draft.settings, data);
}
function collectWorkspaceTasks(
  data: WorkspaceBootstrap,
  projectId: string | null,
  taskOverrides: Record<string, TaskBoardOverride>,
): TaskWithProject[] {
  return data.projectData
    .filter((project) => projectId === null || project.projectId === projectId)
    .flatMap((project) => {
      const title = project.projectTitle;
      const key = project.projectKey;
      return project.tasks.map((task) => {
        const override = taskOverrides[task.id];
        return override === undefined
          ? { ...task, projectKey: key, projectTitle: title }
          : {
              ...task,
              statusId: override.statusId,
              position: override.position,
              projectKey: key,
              projectTitle: title,
            };
      });
    });
}
function withoutTaskOverride(
  overrides: Record<string, TaskBoardOverride>,
  taskId: string,
): Record<string, TaskBoardOverride> {
  return Object.fromEntries(Object.entries(overrides).filter(([id]) => id !== taskId));
}
function toDraft(view: SavedView): ViewDraft {
  return {
    name: view.name,
    description: view.description ?? null,
    projectId: view.projectId ?? null,
    visibility: view.visibility,
    layout: view.layout,
    settings: {
      ...view.settings,
      displayProperties: [...view.settings.displayProperties],
      filters: [...(view.settings.filters ?? [])],
    },
  };
}
function viewDraftEquals(draft: ViewDraft, view: SavedView): boolean {
  const settings = view.settings;
  return (
    draft.name === view.name &&
    (draft.description ?? null) === (view.description ?? null) &&
    (draft.projectId ?? null) === (view.projectId ?? null) &&
    draft.visibility === view.visibility &&
    draft.layout === view.layout &&
    (draft.settings.matrixSubGrouping ?? "none") === (settings.matrixSubGrouping ?? "none") &&
    matrixRowOptions.every(({ value: field }) => {
      const current = draft.settings.matrixGroupOrder?.[field] ?? [];
      const saved = settings.matrixGroupOrder?.[field] ?? [];
      return current.length === saved.length && current.every((key, index) => key === saved[index]);
    }) &&
    (draft.settings.matrixRowGrouping ?? "title") === (settings.matrixRowGrouping ?? "title") &&
    draft.settings.grouping === settings.grouping &&
    draft.settings.subGrouping === settings.subGrouping &&
    draft.settings.ordering === settings.ordering &&
    draft.settings.orderDirection === settings.orderDirection &&
    draft.settings.showSubtasks === settings.showSubtasks &&
    draft.settings.showEmptyGroups === settings.showEmptyGroups &&
    draft.settings.displayProperties.length === settings.displayProperties.length &&
    draft.settings.displayProperties.every(
      (property, index) => property === settings.displayProperties[index],
    ) &&
    draft.settings.filters.length === (settings.filters ?? []).length &&
    draft.settings.filters.every((filter, index) => {
      const savedFilter = settings.filters?.[index];
      return (
        savedFilter !== undefined &&
        filter.field === savedFilter.field &&
        filter.operator === savedFilter.operator &&
        filter.value === savedFilter.value
      );
    })
  );
}
function isSavedView(value: unknown): value is SavedView {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "slug" in value &&
    typeof value.slug === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "visibility" in value &&
    (value.visibility === "private" || value.visibility === "workspace") &&
    "system" in value &&
    typeof value.system === "boolean" &&
    "isDefault" in value &&
    typeof value.isDefault === "boolean" &&
    "settings" in value &&
    typeof value.settings === "object" &&
    value.settings !== null
  );
}
function readError(value: unknown, fallback: string): string {
  return typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
    ? value.error
    : fallback;
}
