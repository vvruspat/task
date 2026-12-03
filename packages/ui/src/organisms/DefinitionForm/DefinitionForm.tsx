"use client";

import { Box, Button, Flex, Heading, Text } from "@radix-ui/themes";
import {
  extractTaskSkillSubtasks,
  normalizeTaskSkillSubtasks,
  type TaskSkillDetail,
  type TaskSkillSubtaskDefinition,
  type WorkspaceMember,
} from "@task/api-client";
import { type ReactNode, useState } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { SubtaskDefinitionEditor } from "../../organisms/SubtaskDefinitionEditor/SubtaskDefinitionEditor.js";

export function DefinitionForm({
  busy,
  detail,
  members,
  onSave,
}: Readonly<{
  busy: boolean;
  detail: TaskSkillDetail;
  members: WorkspaceMember[];
  onSave: (subtasks: TaskSkillSubtaskDefinition[]) => Promise<void>;
}>): ReactNode {
  const { t } = useI18n();
  const [subtasks, setSubtasks] = useState<TaskSkillSubtaskDefinition[]>(
    extractTaskSkillSubtasks(detail),
  );
  const parsed = normalizeTaskSkillSubtasks(subtasks);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onSave(parsed);
      }}
    >
      <Flex direction="column" gap="3">
        <Box>
          <Heading size="3">{t("templates.structure")}</Heading>
          <Text size="2" color="gray">
            {t("templates.structureHint")}
          </Text>
        </Box>
        <SubtaskDefinitionEditor members={members} subtasks={subtasks} onChange={setSubtasks} />
        <Flex justify="between" align="center">
          <Text size="1" color="gray">
            {t("templates.subtaskCount", { count: parsed.length })}
          </Text>
          <Button type="submit" variant="soft" disabled={busy || parsed.length === 0}>
            {t("templates.saveVersion")}
          </Button>
        </Flex>
      </Flex>
    </form>
  );
}
