import type { TaskSummary } from "./client.js";

export function readTaskLabels(task: Partial<Pick<TaskSummary, "metadata">>): string[] {
  // biome-ignore lint/complexity/useLiteralKeys: noPropertyAccessFromIndexSignature requires bracket access.
  const labels = task.metadata?.["labels"];
  return Array.isArray(labels)
    ? labels.filter((label): label is string => typeof label === "string")
    : [];
}

export function collectWorkspaceTaskLabels(tasks: readonly TaskSummary[], locale = "ru"): string[] {
  const unique = new Map<string, string>();
  for (const task of tasks) {
    for (const label of readTaskLabels(task)) {
      const trimmed = label.trim();
      const key = trimmed.toLocaleLowerCase(locale);
      if (trimmed.length > 0 && !unique.has(key)) unique.set(key, trimmed);
    }
  }
  return [...unique.values()].sort((left, right) => left.localeCompare(right, locale));
}
