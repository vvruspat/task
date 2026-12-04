import type { SavedView, TaskSummary } from "@task/api-client";
import { readTaskLabels } from "./task-labels.js";

type ValueTask = Pick<TaskSummary, "title" | "component"> & Partial<Pick<TaskSummary, "metadata">>;
type Field = NonNullable<SavedView["settings"]["matrixRowGrouping"]>;
export type NamedGroup = { key: string; title: string | null };

export function groupingValues(task: ValueTask, field: Field): NamedGroup[] {
  const values =
    field === "label" ? readTaskLabels(task) : [field === "title" ? task.title : task.component];
  const unique = new Map<string, NamedGroup>();
  for (const value of values) {
    const title = value?.normalize("NFKC").trim().replace(/\s+/g, " ");
    if (!title) continue;
    const key = title.toLocaleLowerCase("ru");
    if (!unique.has(key)) unique.set(key, { key, title });
  }
  return unique.size ? [...unique.values()] : [{ key: "", title: null }];
}

export function orderValueGroups<T extends NamedGroup>(
  groups: Iterable<T>,
  saved: readonly string[] = [],
): T[] {
  const ranks = new Map(saved.map((key, index) => [key, index]));
  const rank = (group: T): number =>
    group.title === null ? Infinity : (ranks.get(group.key) ?? saved.length);
  return [...groups].sort((a, b) => rank(a) - rank(b));
}

export function groupTasksByValue<T extends ValueTask>(
  tasks: readonly T[],
  field: Field,
  saved?: readonly string[],
): Array<NamedGroup & { tasks: T[] }> {
  const groups = new Map<string, NamedGroup & { tasks: T[] }>();
  for (const task of tasks) {
    for (const name of groupingValues(task, field)) {
      const group = groups.get(name.key);
      if (group === undefined) groups.set(name.key, { ...name, tasks: [task] });
      else group.tasks.push(task);
    }
  }
  return orderValueGroups(groups.values(), saved);
}
