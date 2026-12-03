"use client";
import { Avatar, Text } from "@radix-ui/themes";
import type { TaskSummary, WorkspaceBootstrap } from "@task/api-client";
import { isValueGrouping } from "@task/api-client";
import { SlidersHorizontal, UserRound } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useContext, useMemo } from "react";
import { CommentCount } from "../../atoms/CommentCount/CommentCount.js";
import { TaskStatusIndicator } from "../../atoms/TaskStatusIndicator/TaskStatusIndicator.js";
import { useI18n } from "../../i18n/i18n.js";
import { SearchPicker } from "../../molecules/SearchPicker/SearchPicker.js";
import type { StatusSlice } from "../../molecules/StatusBreakdown/StatusBreakdown.js";
import { StatusBreakdown } from "../../molecules/StatusBreakdown/StatusBreakdown.js";
import { TaskItem } from "../../organisms/TaskItem/TaskItem.js";
import { GroupedList } from "../../templates/GroupedList/GroupedList.js";
import { TaskBoard } from "../../templates/TaskBoard/TaskBoard.js";
import { TaskMatrix } from "../../templates/TaskMatrix/TaskMatrix.js";
import {
  groupTasksByValue,
  logicalStatusKeyForTask,
  type MatrixRowGrouping,
  mergeLogicalStatusesForProjects,
  noStatusKey,
  type SubtaskMatrix,
  type SavedViewDraft as ViewDraft,
} from "../../views/index.js";
import { matrixFieldLabels } from "./config.js";
import { IssueLinkContext } from "./issue-link.js";
import type {
  DisplayProperty,
  MoveBoardTask,
  OpenTaskPreview,
  TaskGroup,
  TaskWithProject,
  UpdateCardTask,
  ViewGrouping,
  ViewSettings,
} from "./types.js";
export function ViewContent({
  data,
  draft,
  tasks,
  movingTaskId,
  onMoveTask,
  onOpenTask,
  onUpdateTask,
}: Readonly<{
  data: WorkspaceBootstrap;
  draft: ViewDraft;
  tasks: TaskWithProject[];
  movingTaskId: string | null;
  onMoveTask: MoveBoardTask;
  onOpenTask: OpenTaskPreview;
  onUpdateTask: UpdateCardTask;
}>): ReactNode {
  const { t } = useI18n();
  const groups = useMemo(
    () =>
      groupTasks(
        tasks,
        draft.settings.grouping,
        data,
        draft.settings.showEmptyGroups,
        t,
        draft.settings.matrixGroupOrder,
      ),
    [
      tasks,
      draft.settings.grouping,
      draft.settings.showEmptyGroups,
      draft.settings.matrixGroupOrder,
      data,
      t,
    ],
  );
  if (tasks.length === 0)
    return (
      <div className="view-no-tasks">
        <SlidersHorizontal size={24} />
        <strong>{t("views.noTasksTitle")}</strong>
        <Text size="2" color="gray">
          {t("views.noTasksText")}
        </Text>
      </div>
    );
  return draft.layout === "board" ? (
    <BoardView
      groups={groups}
      tasks={tasks}
      data={data}
      draft={draft}
      movingTaskId={movingTaskId}
      onMoveTask={onMoveTask}
      onOpenTask={onOpenTask}
      onUpdateTask={onUpdateTask}
    />
  ) : (
    <ListView groups={groups} data={data} draft={draft} onOpenTask={onOpenTask} />
  );
}

export function MatrixView({
  data,
  draft,
  matrix,
  onOpenTask,
  onUpdateTask,
}: Readonly<{
  data: WorkspaceBootstrap;
  draft: ViewDraft;
  matrix: SubtaskMatrix<TaskWithProject>;
  onOpenTask: OpenTaskPreview;
  onUpdateTask: UpdateCardTask;
}>): ReactNode {
  const { t } = useI18n();
  const primary = draft.settings.matrixRowGrouping ?? "title";
  const secondary = draft.settings.matrixSubGrouping ?? "none";
  const emptyLabel = (field: MatrixRowGrouping): string =>
    t(field === "component" ? "task.noComponent" : "views.ungrouped");
  return (
    <TaskMatrix
      matrix={matrix}
      primaryLabel={t(matrixFieldLabels[primary])}
      secondaryLabel={secondary === "none" ? undefined : t(matrixFieldLabels[secondary])}
      emptyPrimary={emptyLabel(primary)}
      emptySecondary={secondary === "none" ? "" : emptyLabel(secondary)}
      emptyLabel={t("views.noTasksTitle")}
      columnLabel={(task) => t("views.openTask", { task: task.title })}
      missingLabel={(cell) => t("views.missingSubtask", cell)}
      onOpenTask={onOpenTask}
      renderCell={(task) => (
        <MatrixTaskCell
          task={task}
          data={data}
          showTitle={primary !== "title" && secondary !== "title"}
          onOpenTask={onOpenTask}
          onUpdateTask={onUpdateTask}
        />
      )}
    />
  );
}

function MatrixTaskCell({
  task,
  data,
  showTitle,
  onOpenTask,
  onUpdateTask,
}: Readonly<{
  task: TaskWithProject;
  data: WorkspaceBootstrap;
  showTitle: boolean;
  onOpenTask: OpenTaskPreview;
  onUpdateTask: UpdateCardTask;
}>): ReactNode {
  const { t } = useI18n();
  const status = data.statuses.find((item) => item.id === task.statusId);
  const assignee = data.workspace.members.find((member) => member.userId === task.assigneeUserId);
  const style: CSSProperties & { "--matrix-status-color": string } = {
    "--matrix-status-color": status?.color ?? "#A1A1AA",
  };
  return (
    <div className="template-matrix-cell" style={style}>
      <button
        type="button"
        className="template-matrix-preview"
        aria-label={t("views.openTask", { task: task.title })}
        onClick={() => onOpenTask(task)}
      />
      <div className="template-matrix-cell-head">
        <TaskStatusPicker
          status={status}
          statuses={data.statuses.filter((item) => item.projectId === task.projectId)}
          onChange={(statusId) => onUpdateTask(task, { operation: "status", statusId })}
        />
        <strong>{`${task.projectKey}-${task.number}`}</strong>
        <TaskAssigneePicker
          task={task}
          assignee={assignee}
          members={data.workspace.members}
          onChange={(assigneeUserId) =>
            onUpdateTask(task, { operation: "assignee", assigneeUserId })
          }
        />
      </div>
      {showTitle && (
        <Text as="div" size="1">
          {task.title}
        </Text>
      )}
      <TaskCommentCount task={task} />
    </div>
  );
}

function BoardView({
  groups,
  tasks,
  data,
  draft,
  movingTaskId,
  onMoveTask,
  onOpenTask,
  onUpdateTask,
}: Readonly<{
  groups: TaskGroup[];
  tasks: TaskWithProject[];
  data: WorkspaceBootstrap;
  draft: ViewDraft;
  movingTaskId: string | null;
  onMoveTask: MoveBoardTask;
  onOpenTask: OpenTaskPreview;
  onUpdateTask: UpdateCardTask;
}>): ReactNode {
  const { t } = useI18n();
  const canDrag = draft.settings.grouping === "status";
  const rowGroups = useMemo(
    () =>
      draft.settings.subGrouping === "none"
        ? []
        : groupTasks(
            tasks,
            draft.settings.subGrouping,
            data,
            false,
            t,
            draft.settings.matrixGroupOrder,
          ),
    [data, draft.settings.subGrouping, draft.settings.matrixGroupOrder, tasks, t],
  );
  const statusColorsByGroupId = useMemo(() => {
    if (draft.settings.grouping !== "status") return new Map<string, string>();
    return new Map(
      mergeLogicalStatusesForProjects(
        data.statuses,
        new Set(tasks.map((task) => task.projectId)),
      ).map((status) => [status.key, status.color]),
    );
  }, [data.statuses, draft.settings.grouping, tasks]);
  return (
    <TaskBoard
      groups={groups}
      rowGroups={draft.settings.subGrouping === "none" ? undefined : rowGroups}
      canDrag={canDrag}
      movingTaskId={movingTaskId}
      statusColorsByGroupId={statusColorsByGroupId}
      onMoveTask={onMoveTask}
      renderCard={(task) => (
        <TaskCard
          task={task}
          data={data}
          properties={draft.settings.displayProperties}
          moving={movingTaskId === task.id}
          onOpenTask={onOpenTask}
          onUpdateTask={onUpdateTask}
        />
      )}
    />
  );
}

function ListView({
  groups,
  data,
  draft,
  onOpenTask,
}: Readonly<{
  groups: TaskGroup[];
  data: WorkspaceBootstrap;
  draft: ViewDraft;
  onOpenTask: OpenTaskPreview;
}>): ReactNode {
  const { t } = useI18n();
  return (
    <GroupedList
      groups={groups}
      showSubgroups={draft.settings.subGrouping !== "none"}
      getSubgroups={(group) =>
        groupTasks(
          group.tasks,
          draft.settings.subGrouping,
          data,
          false,
          t,
          draft.settings.matrixGroupOrder,
        )
      }
      renderItem={(task) => (
        <TaskLine
          task={task}
          data={data}
          properties={draft.settings.displayProperties}
          onOpenTask={onOpenTask}
        />
      )}
    />
  );
}

function IssueLink({ task }: Readonly<{ task: TaskWithProject }>): ReactNode {
  return useContext(IssueLinkContext)(task);
}
function TaskCard({
  task,
  data,
  properties,
  moving = false,
  onOpenTask,
  onUpdateTask,
}: Readonly<{
  task: TaskWithProject;
  data: WorkspaceBootstrap;
  properties: DisplayProperty[];
  moving?: boolean;
  onOpenTask: OpenTaskPreview;
  onUpdateTask: UpdateCardTask;
}>): ReactNode {
  const { t } = useI18n();
  const status = data.statuses.find((item) => item.id === task.statusId);
  const assignee = data.workspace.members.find((member) => member.userId === task.assigneeUserId);
  const hasSubtasks = subtaskStatusSlices(task.id, data, t("views.noStatus")).length > 0;
  return (
    <TaskItem
      layout="card"
      title={task.title}
      moving={moving}
      previewLabel={t("views.openTask", { task: task.title })}
      onOpen={() => onOpenTask(task)}
      identifier={<IssueLink task={task} />}
      status={
        <TaskStatusPicker
          status={status}
          statuses={data.statuses.filter((item) => item.projectId === task.projectId)}
          onChange={(statusId) => onUpdateTask(task, { operation: "status", statusId })}
        />
      }
      assignee={
        <TaskAssigneePicker
          task={task}
          assignee={assignee}
          members={data.workspace.members}
          onChange={(assigneeUserId) =>
            onUpdateTask(task, { operation: "assignee", assigneeUserId })
          }
        />
      }
      chart={hasSubtasks && <SubtaskStatusChart task={task} data={data} mode="chart" />}
      subtaskLabel={task.parentTaskId == null ? undefined : t("task.subtask")}
      legend={hasSubtasks && <SubtaskStatusChart task={task} data={data} mode="legend" />}
      properties={
        <TaskProperties
          task={task}
          data={data}
          properties={properties.filter(
            (property) => property !== "status" && property !== "assignee",
          )}
        />
      }
      comments={<TaskCommentCount task={task} />}
    />
  );
}

function TaskStatusPicker({
  status,
  statuses,
  onChange,
}: Readonly<{
  status: WorkspaceBootstrap["statuses"][number] | undefined;
  statuses: WorkspaceBootstrap["statuses"];
  onChange: (statusId: string) => Promise<void>;
}>): ReactNode {
  const { t } = useI18n();
  const title = status?.name ?? t("common.backlog");
  return (
    <SearchPicker
      choices={statuses.map((item) => ({
        value: item.id,
        label: item.name,
        icon: <TaskStatusIndicator color={item.color} size="md" />,
      }))}
      selected={status?.id}
      onChange={onChange}
      title={title}
      label={t("views.changeStatus", { status: title })}
      searchLabel={t("views.searchStatus")}
      placeholder={t("views.changeStatusPlaceholder")}
      triggerClassName="task-card-status-trigger"
      trigger={<TaskStatusIndicator color={status?.color} size="sm" />}
    />
  );
}

function TaskAssigneePicker({
  task,
  assignee,
  members,
  onChange,
}: Readonly<{
  task: TaskWithProject;
  assignee: WorkspaceBootstrap["workspace"]["members"][number] | undefined;
  members: WorkspaceBootstrap["workspace"]["members"];
  onChange: (assigneeUserId: string | null) => Promise<void>;
}>): ReactNode {
  const { t } = useI18n();
  const unassignedLabel = t("common.notAssigned");
  const unassignedIcon = <Avatar size="1" fallback={<UserRound size={13} />} />;
  return (
    <SearchPicker
      choices={[
        { value: null, label: unassignedLabel, icon: unassignedIcon, pinned: true },
        ...members.map((member) => ({
          value: member.userId,
          label: member.displayName,
          keywords: `${member.displayName} ${member.email ?? ""}`,
          icon: (
            <Avatar
              size="1"
              src={member.avatarUrl ?? undefined}
              fallback={memberInitials(member.displayName)}
            />
          ),
        })),
      ]}
      selected={assignee?.userId ?? null}
      onChange={onChange}
      align="end"
      title={assignee?.displayName ?? unassignedLabel}
      label={t("views.changeAssignee", { task: task.title })}
      searchLabel={t("views.searchAssignee")}
      placeholder={t("views.assignPlaceholder")}
      triggerClassName="task-card-assignee-trigger"
      contentClassName="assignee"
      trigger={
        assignee === undefined ? (
          unassignedIcon
        ) : (
          <Avatar
            size="1"
            src={assignee.avatarUrl ?? undefined}
            fallback={memberInitials(assignee.displayName)}
          />
        )
      }
    />
  );
}

function memberInitials(displayName: string): string {
  return displayName
    .split(/\s+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase() ?? "")
    .join("");
}

function TaskLine({
  task,
  data,
  properties,
  onOpenTask,
}: Readonly<{
  task: TaskWithProject;
  data: WorkspaceBootstrap;
  properties: DisplayProperty[];
  onOpenTask: OpenTaskPreview;
}>): ReactNode {
  const { t } = useI18n();
  const hasSubtasks = subtaskStatusSlices(task.id, data, t("views.noStatus")).length > 0;
  return (
    <TaskItem
      layout="row"
      title={task.title}
      previewLabel={t("views.openTask", { task: task.title })}
      onOpen={() => onOpenTask(task)}
      identifier={<IssueLink task={task} />}
      status={
        <TaskStatusIndicator
          color={data.statuses.find((status) => status.id === task.statusId)?.color}
          size="sm"
        />
      }
      legend={hasSubtasks && <SubtaskStatusChart task={task} data={data} compact mode="legend" />}
      properties={<TaskProperties task={task} data={data} properties={properties} />}
      comments={<TaskCommentCount task={task} />}
    />
  );
}

function TaskCommentCount({ task }: Readonly<{ task: TaskSummary }>): ReactNode {
  const { t } = useI18n();
  const count = task.commentCount ?? 0;
  return <CommentCount count={count} label={t("views.commentCount", { count })} />;
}

function SubtaskStatusChart({
  task,
  data,
  compact = false,
  mode = "both",
}: Readonly<{
  task: TaskWithProject;
  data: WorkspaceBootstrap;
  compact?: boolean;
  mode?: "both" | "chart" | "legend";
}>): ReactNode {
  const { t } = useI18n();
  if (task.parentTaskId !== null && task.parentTaskId !== undefined) return null;

  const slices = subtaskStatusSlices(task.id, data, t("views.noStatus"));
  const total = slices.reduce((sum, slice) => sum + slice.count, 0);
  if (total === 0) return null;

  const breakdown = slices.map((slice) => `${slice.label}: ${slice.count}`).join(", ");

  return (
    <StatusBreakdown
      slices={slices}
      compact={compact}
      mode={mode}
      label={t("views.subtaskBreakdown", { total, breakdown })}
    />
  );
}

function subtaskStatusSlices(
  parentTaskId: string,
  data: WorkspaceBootstrap,
  noStatusLabel: string,
): StatusSlice[] {
  const counts = new Map<string, number>();
  for (const project of data.projectData) {
    for (const task of project.tasks) {
      if (task.parentTaskId !== parentTaskId) continue;
      const key = task.statusId ?? noStatusKey;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  const slices = data.statuses.flatMap((status) => {
    const count = counts.get(status.id);
    return count === undefined
      ? []
      : [{ id: status.id, label: status.name, color: status.color ?? "#A1A1AA", count }];
  });
  const withoutStatus = counts.get(noStatusKey);
  return withoutStatus === undefined
    ? slices
    : [
        ...slices,
        { id: noStatusKey, label: noStatusLabel, color: "#A1A1AA", count: withoutStatus },
      ];
}

function TaskProperties({
  task,
  data,
  properties,
}: Readonly<{
  task: TaskWithProject;
  data: WorkspaceBootstrap;
  properties: DisplayProperty[];
}>): ReactNode {
  const { locale, t } = useI18n();
  return (
    <div className="saved-task-properties">
      {properties.map((property) => (
        <span key={property}>
          {property === "status" && (
            <TaskStatusIndicator
              color={data.statuses.find((status) => status.id === task.statusId)?.color}
              size="xs"
            />
          )}
          {propertyValue(property, task, data, locale, t)}
        </span>
      ))}
    </div>
  );
}

function groupTasks(
  tasks: TaskWithProject[],
  grouping: ViewGrouping,
  data: WorkspaceBootstrap,
  showEmpty: boolean,
  t: ReturnType<typeof useI18n>["t"],
  groupOrder: ViewSettings["matrixGroupOrder"],
): TaskGroup[] {
  if (grouping === "none") return [{ id: "all", title: t("views.allTasks"), tasks }];
  if (isValueGrouping(grouping)) {
    const emptyTitle = t(grouping === "component" ? "task.noComponent" : "views.ungrouped");
    return groupTasksByValue(tasks, grouping, groupOrder?.[grouping]).map((group) => ({
      id: grouping + ":" + group.key,
      title: group.title ?? emptyTitle,
      tasks: group.tasks,
    }));
  }
  const definitions = groupingDefinitions(grouping, tasks, data, t);
  const parentTaskIds = new Set(
    tasks.flatMap((task) =>
      task.parentTaskId === null || task.parentTaskId === undefined ? [] : [task.parentTaskId],
    ),
  );
  return definitions
    .map((definition) => {
      const groupedTasks = tasks.filter(
        (task) => groupId(task, grouping, parentTaskIds, data) === definition.id,
      );
      if (grouping === "parent_task" && definition.id !== "none") {
        groupedTasks.sort((left, right) => {
          if (left.id === definition.id) return -1;
          if (right.id === definition.id) return 1;
          return 0;
        });
      }
      return { ...definition, tasks: groupedTasks };
    })
    .filter((group) => showEmpty || group.tasks.length > 0);
}
function groupingDefinitions(
  grouping: ViewGrouping,
  tasks: TaskWithProject[],
  data: WorkspaceBootstrap,
  t: ReturnType<typeof useI18n>["t"],
): Array<{ id: string; title: string }> {
  if (grouping === "status")
    return [
      ...mergeLogicalStatusesForProjects(
        data.statuses,
        new Set(tasks.map((task) => task.projectId)),
      ).map((status) => ({
        id: status.key,
        title: status.name,
      })),
    ];
  if (grouping === "project")
    return data.projects.map((project) => ({
      id: project.id,
      title: project.title,
    }));
  if (grouping === "parent_task") {
    const allWorkspaceTasks = data.projectData.flatMap((project) => project.tasks);
    const parentTaskIds = new Set(
      tasks
        .map((task) => task.parentTaskId)
        .filter(
          (parentTaskId): parentTaskId is string =>
            parentTaskId !== null && parentTaskId !== undefined,
        ),
    );
    const visibleRootIds = new Set(
      tasks
        .filter((task) => task.parentTaskId === null || task.parentTaskId === undefined)
        .map((task) => task.id),
    );
    const visibleParentTasks = allWorkspaceTasks.filter((task) => visibleRootIds.has(task.id));
    const visibleParentIds = new Set(visibleParentTasks.map((task) => task.id));
    return [
      ...visibleParentTasks.map((task) => ({ id: task.id, title: task.title })),
      ...[...parentTaskIds]
        .filter((parentTaskId) => !visibleParentIds.has(parentTaskId))
        .map((parentTaskId) => ({
          id: parentTaskId,
          title:
            allWorkspaceTasks.find((task) => task.id === parentTaskId)?.title ??
            t("views.parentTask"),
        })),
      { id: "none", title: t("views.noParentTask") },
    ];
  }
  return [{ id: "all", title: t("views.allTasks") }];
}
function groupId(
  task: TaskWithProject,
  grouping: ViewGrouping,
  parentTaskIds: ReadonlySet<string>,
  data: WorkspaceBootstrap,
): string {
  if (grouping === "status") return logicalStatusKeyForTask(task.statusId, data.statuses);
  if (grouping === "project") return task.projectId;
  if (grouping === "parent_task") {
    if (task.parentTaskId !== null && task.parentTaskId !== undefined) return task.parentTaskId;
    return parentTaskIds.has(task.id) ? task.id : "none";
  }
  return "all";
}
function propertyValue(
  property: DisplayProperty,
  task: TaskWithProject,
  data: WorkspaceBootstrap,
  locale: "en" | "ru",
  t: ReturnType<typeof useI18n>["t"],
): string {
  if (property === "status")
    return data.statuses.find((status) => status.id === task.statusId)?.name ?? t("views.noStatus");
  if (property === "project") return task.projectTitle;
  if (property === "assignee")
    return task.assigneeUserId === null || task.assigneeUserId === undefined
      ? t("common.notAssigned")
      : (data.workspace.members.find((member) => member.userId === task.assigneeUserId)
          ?.displayName ?? t("task.assignee"));
  if (property === "due_at") return formatDate(task.dueAt, locale, t("views.noDueDate"));
  if (property === "created_at")
    return t("views.createdDate", { date: formatDate(task.createdAt, locale, "—") });
  return t("common.updated", { date: formatDate(task.updatedAt, locale, "—") });
}
function formatDate(value: string | null | undefined, locale: "en" | "ru", empty: string): string {
  return value === null || value === undefined
    ? empty
    : new Intl.DateTimeFormat(locale, {
        day: "2-digit",
        month: "short",
      }).format(new Date(value));
}
