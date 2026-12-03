import type {
  CreateTaskSkillInput,
  PreviewTaskSkillApplyInput,
  TaskSkillDetail,
  TaskSkillSubtaskDefinition,
  TaskSkillVersionSummary,
} from "./client.js";
export function splitTaskSkillList(value: string): string[] {
  return [
    ...new Set(
      value
        .split(/[\n,]/)
        .map((item) => item.trim())
        .filter((item) => item.length > 0),
    ),
  ];
}

export function buildCreateTaskSkillInput(input: {
  aliases: string;
  description: string;
  name: string;
  subtasks: TaskSkillSubtaskDefinition[];
}): CreateTaskSkillInput {
  return {
    aliases: splitTaskSkillList(input.aliases),
    definition: {
      subtasks: normalizeTaskSkillSubtasks(input.subtasks),
    },
    description: nullableText(input.description),
    name: input.name.trim(),
  };
}

export function buildTaskSkillApplyInput(input: {
  addedSubtasks: string;
  projectId: string;
  removedSubtasks: string;
  rootTaskTitle: string;
}): PreviewTaskSkillApplyInput {
  const addSubtasks = splitTaskSkillList(input.addedSubtasks);
  const removeSubtasks = splitTaskSkillList(input.removedSubtasks);
  const overrides = {
    ...(addSubtasks.length > 0 ? { addSubtasks } : {}),
    ...(removeSubtasks.length > 0 ? { removeSubtasks } : {}),
  };
  return {
    ...(Object.keys(overrides).length > 0 ? { overrides } : {}),
    projectId: input.projectId,
    rootTaskTitle: input.rootTaskTitle.trim(),
  };
}

export function extractTaskSkillSubtasks(detail: TaskSkillDetail): TaskSkillSubtaskDefinition[] {
  return getLatestTaskSkillVersion(detail)?.definition.subtasks ?? [];
}

export function normalizeTaskSkillSubtasks(
  subtasks: TaskSkillSubtaskDefinition[],
): TaskSkillSubtaskDefinition[] {
  return subtasks.flatMap((subtask) => {
    const title = subtask.title.trim();
    if (title.length === 0) return [];
    const description = subtask.description?.trim() || null;
    const labels = [
      ...new Set((subtask.labels ?? []).map((label) => label.trim()).filter(Boolean)),
    ];
    return [
      {
        title,
        ...(description === null ? {} : { description }),
        ...(subtask.assigneeUserId == null ? {} : { assigneeUserId: subtask.assigneeUserId }),
        ...(labels.length === 0 ? {} : { labels }),
      },
    ];
  });
}

export function getLatestTaskSkillVersion(
  detail: TaskSkillDetail,
): TaskSkillVersionSummary | undefined {
  return detail.versions.reduce<TaskSkillVersionSummary | undefined>(
    (latest, version) =>
      latest === undefined || version.version > latest.version ? version : latest,
    undefined,
  );
}

function nullableText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}
