"use client";

import { Button, Flex, Heading, TextArea, TextField } from "@radix-ui/themes";
import {
  splitTaskSkillList,
  type TaskSkillDetail,
  type UpdateTaskSkillMetadataInput,
} from "@task/api-client";
import { type ReactNode, useState } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { FormField } from "../../molecules/FormField/FormField.js";

export function MetadataForm({
  busy,
  detail,
  onSave,
}: Readonly<{
  busy: boolean;
  detail: TaskSkillDetail;
  onSave: (input: UpdateTaskSkillMetadataInput) => Promise<void>;
}>): ReactNode {
  const { t } = useI18n();
  const [name, setName] = useState(detail.name);
  const [description, setDescription] = useState(detail.description ?? "");
  const [aliases, setAliases] = useState(detail.aliases.join(", "));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onSave({
          aliases: splitTaskSkillList(aliases),
          description: description.trim().length === 0 ? null : description.trim(),
          name: name.trim(),
        });
      }}
    >
      <Flex direction="column" gap="3">
        <Heading size="3">{t("templates.basics")}</Heading>
        <FormField label={t("common.name")}>
          <TextField.Root value={name} onChange={(event) => setName(event.target.value)} />
        </FormField>
        <FormField label={t("common.description")}>
          <TextArea value={description} onChange={(event) => setDescription(event.target.value)} />
        </FormField>
        <FormField label={t("templates.aliases")}>
          <TextField.Root
            value={aliases}
            onChange={(event) => setAliases(event.target.value)}
            placeholder={t("templates.aliasPlaceholder")}
          />
        </FormField>
        <Flex justify="end">
          <Button type="submit" variant="soft" disabled={busy || name.trim().length === 0}>
            {t("common.save")}
          </Button>
        </Flex>
      </Flex>
    </form>
  );
}
