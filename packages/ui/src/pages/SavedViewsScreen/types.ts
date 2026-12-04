import type { SavedView, TaskSummary } from "@task/api-client";
export type ViewSettings = SavedView["settings"];
export type ViewGrouping = ViewSettings["grouping"];
export type DisplayProperty = ViewSettings["displayProperties"][number];
export type ViewFilter = ViewSettings["filters"][number];
export type FilterField = ViewFilter["field"];
export type FilterOperator = ViewFilter["operator"];
export type TaskWithProject = TaskSummary & {
  projectKey: string;
  projectTitle: string;
};
export type TaskGroup = { id: string; title: string; tasks: TaskWithProject[] };

export type MoveBoardTask = (
  task: TaskWithProject,
  targetStatusKey: string,
  targetTasks: TaskWithProject[],
) => Promise<void>;
export type OpenTaskPreview = (task: TaskWithProject) => void;
export type QuickTaskUpdate =
  | { operation: "assignee"; assigneeUserId: string | null }
  | { operation: "status"; statusId: string };
export type UpdateCardTask = (task: TaskWithProject, update: QuickTaskUpdate) => Promise<void>;
