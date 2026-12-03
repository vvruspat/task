import type { WorkspaceBootstrap } from "@task/api-client";
import type { TaskWithProject, ViewFilter, ViewSettings } from "../pages/SavedViewsScreen/types.js";
import { logicalStatusKeyForTask, normalizeStatusFilterValue } from "./logical-statuses.js";
import { parentTaskSortTitle } from "./task-hierarchy.js";

export function matchesFilters(
  task: TaskWithProject,
  filters: ViewFilter[],
  data: WorkspaceBootstrap,
): boolean {
  return filters.every((filter) => matchesFilter(task, filter, data));
}
function matchesFilter(
  task: TaskWithProject,
  filter: ViewFilter,
  data: WorkspaceBootstrap,
): boolean {
  if (filter.field === "due_date") {
    if (filter.operator === "is_empty") return task.dueAt === null || task.dueAt === undefined;
    if (filter.operator === "is_not_empty") return task.dueAt !== null && task.dueAt !== undefined;
    if (task.dueAt === null || task.dueAt === undefined || filter.value === null) return false;
    const taskDate = task.dueAt.slice(0, 10);
    return filter.operator === "before" ? taskDate < filter.value : taskDate > filter.value;
  }
  if (filter.field === "content") {
    const query = (filter.value ?? "").toLocaleLowerCase("ru");
    const content = `${task.title}\n${task.description ?? ""}`.toLocaleLowerCase("ru");
    const contains = content.includes(query);
    return filter.operator === "not_contains" ? !contains : contains;
  }
  const actualValue =
    filter.field === "status"
      ? logicalStatusKeyForTask(task.statusId, data.statuses)
      : filter.field === "project"
        ? task.projectId
        : filter.field === "template"
          ? (task.sourceSkillId ?? "none")
          : filter.field === "assignee"
            ? (task.assigneeUserId ?? "none")
            : (task.createdByUserId ?? "none");
  const expectedValue =
    filter.field === "status"
      ? normalizeStatusFilterValue(filter.value, data.statuses)
      : filter.value;
  const matches = actualValue === expectedValue;
  return filter.operator === "is_not" ? !matches : matches;
}
export function sortTasks(
  tasks: TaskWithProject[],
  settings: ViewSettings,
  data: WorkspaceBootstrap,
): TaskWithProject[] {
  const taskById = new Map(tasks.map((task) => [task.id, task]));
  return [...tasks].sort((left, right) => {
    let result = 0;
    if (settings.ordering === "title") result = left.title.localeCompare(right.title, "ru");
    else if (settings.ordering === "parent_task_title")
      result = parentTaskSortTitle(left, taskById).localeCompare(
        parentTaskSortTitle(right, taskById),
        "ru",
      );
    else if (settings.ordering === "status")
      result = logicalStatusKeyForTask(left.statusId, data.statuses).localeCompare(
        logicalStatusKeyForTask(right.statusId, data.statuses),
        "ru",
      );
    else if (settings.ordering === "created_at")
      result = left.createdAt.localeCompare(right.createdAt);
    else if (settings.ordering === "updated_at")
      result = left.updatedAt.localeCompare(right.updatedAt);
    else if (settings.ordering === "due_at")
      result = (left.dueAt ?? "9999").localeCompare(right.dueAt ?? "9999");
    else result = Number(left.position) - Number(right.position);
    return settings.orderDirection === "asc" ? result : -result;
  });
}
