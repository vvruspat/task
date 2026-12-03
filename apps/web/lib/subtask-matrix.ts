import type { SavedView, TaskSummary } from "@task/api-client";
import { readTaskLabels } from "./task-labels.ts";

type MatrixTask = Pick<TaskSummary, "id" | "parentTaskId" | "title" | "component"> &
  Partial<Pick<TaskSummary, "metadata">>;
type MatrixSettings = Pick<
  SavedView["settings"],
  "matrixRowGrouping" | "matrixSubGrouping" | "matrixGroupOrder"
>;
export type MatrixRowGrouping = NonNullable<MatrixSettings["matrixRowGrouping"]>;

type NamedGroup = { key: string; title: string | null };
type MatrixRow<TTask> = NamedGroup & { cells: TTask[][] };
type Group<TTask> = NamedGroup & { rows: MatrixRow<TTask>[] };
export type MatrixChoices = Record<MatrixRowGrouping, NamedGroup[]>;
export type SubtaskMatrix<TTask> = {
  columns: TTask[];
  groups: Group<TTask>[];
  choices: MatrixChoices;
};

function groupingValues(task: MatrixTask, field: MatrixRowGrouping): NamedGroup[] {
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

export function buildSubtaskMatrix<TTask extends MatrixTask>(
  tasks: readonly TTask[],
  settings: MatrixSettings = {},
): SubtaskMatrix<TTask> {
  const primary = settings.matrixRowGrouping ?? "title";
  const secondary = settings.matrixSubGrouping ?? "none";
  const columns = tasks.filter((task) => task.parentTaskId == null);
  const columnIndexes = new Map(columns.map((task, index) => [task.id, index]));
  const groups = new Map<string, NamedGroup & { rows: Map<string, MatrixRow<TTask>> }>();
  const names: Record<MatrixRowGrouping, Map<string, NamedGroup>> = {
    title: new Map(),
    component: new Map(),
    label: new Map(),
  };
  for (const task of tasks) {
    if (task.parentTaskId == null) continue;
    const column = columnIndexes.get(task.parentTaskId);
    if (column === undefined) continue;
    const children =
      secondary === "none" ? [{ key: "", title: null }] : groupingValues(task, secondary);
    for (const name of groupingValues(task, primary)) {
      let group = groups.get(name.key);
      if (group === undefined) {
        group = { ...name, rows: new Map() };
        groups.set(name.key, group);
        names[primary].set(name.key, name);
      }
      for (const child of children) {
        let row = group.rows.get(child.key);
        if (row === undefined) {
          row = { ...child, cells: columns.map(() => []) };
          group.rows.set(child.key, row);
          if (secondary !== "none" && !names[secondary].has(child.key))
            names[secondary].set(child.key, child);
        }
        row.cells[column]?.push(task);
      }
    }
  }

  const choices: MatrixChoices = { title: [], component: [], label: [] };
  const ranks = (field: MatrixRowGrouping): Map<string, number> => {
    const observed = names[field];
    const keys = new Set([...(settings.matrixGroupOrder?.[field] ?? []), ...observed.keys()]);
    const rank = new Map<string, number>();
    for (const key of keys) {
      const entry = observed.get(key);
      if (entry === undefined || entry.title === null) continue;
      rank.set(key, rank.size);
      choices[field].push(entry);
    }
    return rank;
  };
  const primaryRanks = ranks(primary);
  const secondaryRanks = secondary === "none" ? new Map<string, number>() : ranks(secondary);
  function ordered<T extends NamedGroup>(items: Iterable<T>, rank: Map<string, number>): T[] {
    return [...items].sort(
      (a, b) => (rank.get(a.key) ?? rank.size) - (rank.get(b.key) ?? rank.size),
    );
  }
  return {
    columns,
    choices,
    groups: ordered(groups.values(), primaryRanks).map((group) => ({
      key: group.key,
      title: group.title,
      rows: ordered(group.rows.values(), secondaryRanks),
    })),
  };
}

/** Keep ranks for groups hidden by the current view filters when moving two visible neighbors. */
export function moveMatrixGroup(
  choices: MatrixChoices[MatrixRowGrouping],
  saved: readonly string[],
  index: number,
  offset: 1 | -1,
): string[] {
  const keys = [...new Set([...saved, ...choices.map((choice) => choice.key)])];
  const from = choices[index];
  const to = choices[index + offset];
  if (!from || !to) return keys;
  const fromIndex = keys.indexOf(from.key);
  const toIndex = keys.indexOf(to.key);
  keys[fromIndex] = to.key;
  keys[toIndex] = from.key;
  return keys;
}
