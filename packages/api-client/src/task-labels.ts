import type { TaskSummary } from "./client.js";

export function readTaskLabels(task: Partial<Pick<TaskSummary, "metadata">>): string[] {
  // biome-ignore lint/complexity/useLiteralKeys: noPropertyAccessFromIndexSignature requires bracket access.
  const labels = task.metadata?.["labels"];
  return Array.isArray(labels)
    ? labels.filter((label): label is string => typeof label === "string")
    : [];
}

export function collectWorkspaceTaskLabels(tasks: readonly TaskSummary[], locale = "ru"): string[] {
  return collectWorkspaceTaskValues(tasks, "label", locale);
}

export function collectWorkspaceTaskOptions(
  tasks: readonly TaskSummary[],
  locale = "ru",
): { labels: string[]; components: string[] } {
  return {
    labels: collectWorkspaceTaskLabels(tasks, locale),
    components: collectWorkspaceTaskValues(tasks, "component", locale),
  };
}

function collectWorkspaceTaskValues(
  tasks: readonly TaskSummary[],
  field: "label" | "component",
  locale: string,
): string[] {
  const unique = new Map<string, string>();
  for (const task of tasks) {
    const values =
      field === "label" ? readTaskLabels(task) : task.component ? [task.component] : [];
    for (const value of values) {
      const trimmed = value.trim();
      const key = trimmed.toLocaleLowerCase(locale);
      if (trimmed.length > 0 && !unique.has(key)) unique.set(key, trimmed);
    }
  }
  return [...unique.values()].sort((left, right) => left.localeCompare(right, locale));
}
