"use client";

import {
  Button,
  Flex,
  Grid,
  IconButton,
  Select,
  Separator,
  Text,
  TextField,
} from "@radix-ui/themes";
import {
  splitTaskSkillList,
  type TaskSkillSubtaskDefinition,
  type WorkspaceMember,
} from "@task/api-client";
import { Plus, X } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { FormField } from "../../molecules/FormField/FormField.js";

export function SubtaskDefinitionEditor({
  members,
  onChange,
  subtasks,
}: Readonly<{
  members: WorkspaceMember[];
  onChange: (subtasks: TaskSkillSubtaskDefinition[]) => void;
  subtasks: TaskSkillSubtaskDefinition[];
}>): ReactNode {
  const { t } = useI18n();
  const updateSubtask = (index: number, changes: Partial<TaskSkillSubtaskDefinition>): void => {
    onChange(
      subtasks.map((subtask, subtaskIndex) =>
        subtaskIndex === index ? { ...subtask, ...changes } : subtask,
      ),
    );
  };

  return (
    <Flex direction="column" gap="3">
      {subtasks.map((subtask, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: unsaved template rows have no durable identifier yet.
        <Flex key={`subtask-${index}`} direction="column" gap="2">
          {index > 0 && <Separator size="4" />}
          <Flex align="center" justify="between" gap="2">
            <Text size="2" weight="medium">
              {t("templates.subtaskNumber", { count: index + 1 })}
            </Text>
            <IconButton
              type="button"
              aria-label={t("templates.removeSubtask", { count: index + 1 })}
              color="gray"
              variant="ghost"
              disabled={subtasks.length === 1}
              onClick={() => onChange(subtasks.filter((_, subtaskIndex) => subtaskIndex !== index))}
            >
              <X size={15} />
            </IconButton>
          </Flex>
          <Grid columns={{ initial: "1", sm: "1fr 1fr" }} gap="2">
            <FormField label={t("common.name")}>
              <TextField.Root
                value={subtask.title}
                placeholder={t("templates.subtaskTitlePlaceholder")}
                onChange={(event) => updateSubtask(index, { title: event.target.value })}
              />
            </FormField>
            <FormField label={t("task.assignee")}>
              <Select.Root
                value={subtask.assigneeUserId ?? unassignedValue}
                onValueChange={(value) =>
                  updateSubtask(index, {
                    assigneeUserId: value === unassignedValue ? null : value,
                  })
                }
              >
                <Select.Trigger />
                <Select.Content>
                  <Select.Item value={unassignedValue}>{t("common.notAssigned")}</Select.Item>
                  {members.map((member) => (
                    <Select.Item key={member.userId} value={member.userId}>
                      {member.displayName}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
            </FormField>
            <FormField label={t("common.description")}>
              <TextField.Root
                value={subtask.description ?? ""}
                placeholder={t("templates.optional")}
                onChange={(event) => updateSubtask(index, { description: event.target.value })}
              />
            </FormField>
            <FormField label={t("task.labels")}>
              <TextField.Root
                value={(subtask.labels ?? []).join(", ")}
                placeholder={t("templates.labelsPlaceholder")}
                onChange={(event) =>
                  updateSubtask(index, {
                    labels: splitTaskSkillList(event.target.value),
                  })
                }
              />
            </FormField>
          </Grid>
        </Flex>
      ))}
      <Flex justify="start">
        <Button
          type="button"
          color="gray"
          variant="soft"
          onClick={() => onChange([...subtasks, { title: "" }])}
        >
          <Plus size={15} /> {t("templates.addSubtask")}
        </Button>
      </Flex>
    </Flex>
  );
}

const unassignedValue = "unassigned";
