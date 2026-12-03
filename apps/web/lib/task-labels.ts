import type { TaskSummary } from "@task/api-client";

export function readTaskLabels(task: Partial<Pick<TaskSummary, "metadata">>): string[] {
  // biome-ignore lint/complexity/useLiteralKeys: noPropertyAccessFromIndexSignature requires bracket access.
  const labels = task.metadata?.["labels"];
  return Array.isArray(labels)
    ? labels.filter((label): label is string => typeof label === "string")
    : [];
}
