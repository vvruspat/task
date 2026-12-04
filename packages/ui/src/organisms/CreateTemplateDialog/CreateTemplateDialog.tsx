"use client";

import { Button, Dialog, Flex, Text, TextArea, TextField } from "@radix-ui/themes";
import {
  buildCreateTaskSkillInput,
  normalizeTaskSkillSubtasks,
  type TaskSkillSubtaskDefinition,
  type WorkspaceMember,
} from "@task/api-client";
import { type FormEvent, type ReactNode, useState } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { FormField } from "../../molecules/FormField/FormField.js";
import { FormDialog } from "../../organisms/FormDialog/FormDialog.js";
import { SubtaskDefinitionEditor } from "../../organisms/SubtaskDefinitionEditor/SubtaskDefinitionEditor.js";

export function CreateTemplateDialog({
  busy,
  members,
  onCreate,
  onOpenChange,
  open,
}: Readonly<{
  busy: boolean;
  members: WorkspaceMember[];
  onCreate: (input: ReturnType<typeof buildCreateTaskSkillInput>) => Promise<void>;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}>): ReactNode {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [aliases, setAliases] = useState("");
  const [subtasks, setSubtasks] = useState<TaskSkillSubtaskDefinition[]>([{ title: "" }]);
  const parsedSubtasks = normalizeTaskSkillSubtasks(subtasks);
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      maxWidth="560px"
      title={t("templates.new")}
      description={t("templates.newHint")}
    >
      <form
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          void onCreate(
            buildCreateTaskSkillInput({
              aliases,
              description,
              name,
              subtasks,
            }),
          );
        }}
      >
        <Flex direction="column" gap="3" mt="4">
          <FormField label={t("common.name")}>
            <TextField.Root
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t("templates.namePlaceholder")}
            />
          </FormField>
          <FormField label={t("common.description")}>
            <TextArea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </FormField>
          <FormField label={t("templates.aliases")}>
            <TextField.Root
              value={aliases}
              onChange={(event) => setAliases(event.target.value)}
              placeholder={t("templates.aliasPlaceholder")}
            />
          </FormField>
          <SubtaskDefinitionEditor members={members} subtasks={subtasks} onChange={setSubtasks} />
          <Flex justify="between" align="center">
            <Text color="gray" size="1">
              {t("templates.subtaskCount", { count: parsedSubtasks.length })}
            </Text>
            <Flex gap="2">
              <Dialog.Close>
                <Button type="button" variant="soft" color="gray">
                  {t("common.cancel")}
                </Button>
              </Dialog.Close>
              <Button
                type="submit"
                disabled={busy || name.trim().length === 0 || parsedSubtasks.length === 0}
              >
                {busy ? t("workspace.creating") : t("common.create")}
              </Button>
            </Flex>
          </Flex>
        </Flex>
      </form>
    </FormDialog>
  );
}
