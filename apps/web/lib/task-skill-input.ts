import type { TaskSkillApplyPreview, TaskSkillDetail, TaskSkillSummary } from "@task/api-client";

export type AppliedTaskSkillSummary = {
  createdCount: number;
  projectId: string;
  rootTaskId: string;
};

export function isTaskSkillDetail(value: unknown): value is TaskSkillDetail {
  if (!isTaskSkillSummary(value) || !("versions" in value) || !Array.isArray(value.versions))
    return false;
  return value.versions.every(
    (version) =>
      isRecord(version) &&
      hasString(version, "id") &&
      hasString(version, "workspaceId") &&
      hasString(version, "taskSkillId") &&
      hasString(version, "createdByUserId") &&
      hasString(version, "createdAt") &&
      typeof version["version"] === "number" &&
      isRecord(version["definition"]),
  );
}

export function isTaskSkillApplyPreview(value: unknown): value is TaskSkillApplyPreview {
  return (
    isRecord(value) &&
    hasString(value, "workspaceId") &&
    hasString(value, "projectId") &&
    hasString(value, "taskSkillId") &&
    hasString(value, "taskSkillVersionId") &&
    hasString(value, "rootTaskTitle") &&
    typeof value["taskSkillVersion"] === "number" &&
    Array.isArray(value["subtasks"]) &&
    value["subtasks"].every(isTaskSkillApplyPreviewSubtask)
  );
}

function isTaskSkillApplyPreviewSubtask(value: unknown): boolean {
  return (
    isRecord(value) &&
    hasString(value, "title") &&
    (value["source"] === "skill" || value["source"] === "added") &&
    isOptionalNullableString(value["description"]) &&
    isOptionalNullableString(value["assigneeUserId"]) &&
    isStringArray(value["labels"])
  );
}

export function isAppliedTaskSkillSummary(value: unknown): value is AppliedTaskSkillSummary {
  return (
    isRecord(value) &&
    typeof value["createdCount"] === "number" &&
    hasString(value, "projectId") &&
    hasString(value, "rootTaskId")
  );
}

export function readApiError(value: unknown, fallback: string): string {
  return isRecord(value) && hasString(value, "error") ? value["error"] : fallback;
}

function isTaskSkillSummary(value: unknown): value is TaskSkillSummary {
  return (
    isRecord(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "name") &&
    hasString(value, "createdByUserId") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt") &&
    isStringArray(value["aliases"]) &&
    isOptionalNullableString(value["description"]) &&
    isOptionalNullableString(value["archivedAt"])
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasString<Key extends string>(
  value: Record<string, unknown>,
  key: Key,
): value is Record<string, unknown> & Record<Key, string> {
  return typeof value[key] === "string";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isOptionalNullableString(value: unknown): value is string | null | undefined {
  return value === undefined || value === null || typeof value === "string";
}
