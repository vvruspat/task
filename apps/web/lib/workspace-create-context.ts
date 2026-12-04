import type { WorkspaceStatus } from "@task/api-client";

export type WorkspaceCreateContext = Readonly<{
  labels: string[];
  components?: string[];
  projectlessProjectId: string | null;
  statuses: WorkspaceStatus[];
}>;

export { collectWorkspaceTaskLabels, collectWorkspaceTaskOptions } from "@task/api-client";

export function isWorkspaceCreateContext(value: unknown): value is WorkspaceCreateContext {
  return (
    typeof value === "object" &&
    value !== null &&
    "labels" in value &&
    Array.isArray(value.labels) &&
    value.labels.every((label) => typeof label === "string") &&
    (!("components" in value) ||
      (Array.isArray(value.components) &&
        value.components.every((item) => typeof item === "string"))) &&
    "projectlessProjectId" in value &&
    (typeof value.projectlessProjectId === "string" || value.projectlessProjectId === null) &&
    "statuses" in value &&
    Array.isArray(value.statuses) &&
    value.statuses.every(isWorkspaceStatus)
  );
}

function isWorkspaceStatus(value: unknown): value is WorkspaceStatus {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "workspaceId" in value &&
    typeof value.workspaceId === "string" &&
    "projectId" in value &&
    typeof value.projectId === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "color" in value &&
    typeof value.color === "string" &&
    "position" in value &&
    typeof value.position === "string" &&
    "isDone" in value &&
    typeof value.isDone === "boolean" &&
    "createdAt" in value &&
    typeof value.createdAt === "string" &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string"
  );
}
