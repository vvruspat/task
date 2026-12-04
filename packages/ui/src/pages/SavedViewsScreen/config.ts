import type { SavedView } from "@task/api-client";
import {
  Box,
  CalendarDays,
  type Funnel,
  Search,
  SlidersHorizontal,
  UserRound,
  Workflow,
} from "lucide-react";
import type { MessageKey } from "../../i18n/messages.js";
import type { MatrixRowGrouping } from "../../views/index.js";
import type {
  DisplayProperty,
  FilterField,
  FilterOperator,
  ViewGrouping,
  ViewSettings,
} from "./types.js";
export const defaultSettings: ViewSettings = {
  grouping: "status",
  subGrouping: "none",
  ordering: "manual",
  orderDirection: "asc",
  showSubtasks: true,
  showEmptyGroups: false,
  displayProperties: ["status", "project", "due_at"],
  filters: [],
};
export const matrixFieldLabels: Record<MatrixRowGrouping, MessageKey> = {
  title: "views.subtaskTitle",
  component: "task.component",
  label: "task.label",
};

export const matrixRowOptions = (["title", "component", "label"] as const).map((value) => ({
  value,
  label: matrixFieldLabels[value],
}));

export const groupingOptions: ReadonlyArray<{ value: ViewGrouping; label: MessageKey }> = [
  { value: "none", label: "views.group.none" },
  { value: "status", label: "common.status" },
  { value: "project", label: "common.project" },
  { value: "parent_task", label: "views.parentTask" },
  { value: "title", label: "common.name" },
  { value: "component", label: "task.component" },
  { value: "label", label: "task.label" },
];
export const orderingOptions: ReadonlyArray<{
  value: ViewSettings["ordering"];
  label: MessageKey;
}> = [
  { value: "manual", label: "views.order.manual" },
  { value: "title", label: "common.name" },
  { value: "parent_task_title", label: "views.order.parentTaskTitle" },
  { value: "status", label: "common.status" },
  { value: "created_at", label: "views.created" },
  { value: "updated_at", label: "views.updated" },
  { value: "due_at", label: "workspace.dueDate" },
];
export const visibilityOptions: ReadonlyArray<{
  value: SavedView["visibility"];
  label: MessageKey;
}> = [
  { value: "private", label: "views.visibility.private" },
  { value: "workspace", label: "views.visibility.workspace" },
];
export const propertyLabels: Record<DisplayProperty, MessageKey> = {
  status: "common.status",
  project: "common.project",
  assignee: "task.assignee",
  due_at: "workspace.dueDate",
  created_at: "views.created",
  updated_at: "views.updated",
};
export const allProperties: readonly DisplayProperty[] = [
  "status",
  "project",
  "assignee",
  "due_at",
  "created_at",
  "updated_at",
];
export const filterFields: ReadonlyArray<{
  field: FilterField;
  icon: typeof Funnel;
  label: MessageKey;
}> = [
  { field: "status", icon: SlidersHorizontal, label: "common.status" },
  { field: "assignee", icon: UserRound, label: "task.assignee" },
  { field: "creator", icon: UserRound, label: "views.creator" },
  { field: "project", icon: Box, label: "common.project" },
  { field: "template", icon: Workflow, label: "common.template" },
  { field: "due_date", icon: CalendarDays, label: "views.dates" },
  { field: "content", icon: Search, label: "views.content" },
];
export const filterOperators: readonly FilterOperator[] = [
  "is",
  "is_not",
  "before",
  "after",
  "contains",
  "not_contains",
  "is_empty",
  "is_not_empty",
];
