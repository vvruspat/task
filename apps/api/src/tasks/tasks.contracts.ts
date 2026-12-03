export type TaskSummary = {
  component?: string | null;
  id: string;
  workspaceId: string;
  projectId: string;
  number: number;
  parentTaskId: string | null;
  title: string;
  description: string | null;
  statusId: string | null;
  assigneeUserId: string | null;
  createdByUserId: string;
  position: string;
  dueAt: Date | null;
  sourceSkillId: string | null;
  sourceSkillVersionId: string | null;
  metadata: Record<string, unknown>;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  commentCount?: number;
};

export type TaskDetail = TaskSummary;

export type ListActiveTasksInput = {
  assigneeUserId?: string;
};

export type CreateTaskInput = {
  component?: string | null;
  title: string;
  assigneeUserId?: string | null;
  statusId?: string | null;
  parentTaskId?: string | null;
  description?: string | null;
  position?: string | null;
  dueAt?: string | null;
  metadata?: Record<string, unknown>;
};

export type AddTaskSubtaskInput = {
  component?: string | null;
  title: string;
  description?: string | null;
  position?: string | null;
  dueAt?: string | null;
  metadata?: Record<string, unknown>;
};

export type AddTaskSubtasksInput = {
  subtasks: AddTaskSubtaskInput[];
};

export type UpdateTaskInput = {
  labels?: string[];
  component?: string | null;
  title?: string;
  description?: string | null;
  metadata?: Record<string, unknown>;
};

export type MoveTaskInput = {
  parentTaskId: string | null;
  position: string;
};

export type UpdateTaskStatusInput = {
  statusId: string | null;
  position?: string;
};

export type UpdateTaskAssigneeInput = {
  assigneeUserId: string | null;
};

export type UpdateTaskDueDateInput = {
  dueAt: string | null;
};

export const taskTableSortFields = [
  "title",
  "status",
  "assignee",
  "dueAt",
  "createdAt",
  "updatedAt",
] as const;
export type TaskTableSortField = (typeof taskTableSortFields)[number];
export type TaskTableSortDirection = "asc" | "desc";

export type ListTaskTableInput = {
  search?: string;
  statusId?: string;
  statusFilter?: "unassigned";
  assigneeUserId?: string;
  assigneeFilter?: "unassigned";
  dueFrom?: string;
  dueTo?: string;
  sortBy: TaskTableSortField;
  sortDirection: TaskTableSortDirection;
  page: number;
  pageSize: number;
};

export type TaskTablePage = {
  items: TaskSummary[];
  page: number;
  pageSize: number;
  total: number;
};

export type BulkUpdateTasksInput = {
  taskIds: string[];
  statusId?: string | null;
  assigneeUserId?: string | null;
  dueAt?: string | null;
};
