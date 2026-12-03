"use client";

import { Button, Dialog, Flex, TextField } from "@radix-ui/themes";
import type { CloneTaskSkillInput, TaskSkillDetail } from "@task/api-client";
import { type ReactNode, useState } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { FormField } from "../../molecules/FormField/FormField.js";
import { FormDialog } from "../../organisms/FormDialog/FormDialog.js";

export function CloneTemplateDialog({
  busy,
  detail,
  onClone,
  onOpenChange,
  open,
}: Readonly<{
  busy: boolean;
  detail: TaskSkillDetail;
  onClone: (input: CloneTaskSkillInput) => Promise<void>;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}>): ReactNode {
  const { t } = useI18n();
  const [name, setName] = useState(() => t("templates.copyDefault", { name: detail.name }));
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      maxWidth="440px"
      title={t("templates.cloneTitle")}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void onClone({
            aliases: detail.aliases,
            description: detail.description ?? null,
            name: name.trim(),
          });
        }}
      >
        <Flex direction="column" gap="4" mt="4">
          <FormField label={t("templates.copyName")}>
            <TextField.Root value={name} onChange={(event) => setName(event.target.value)} />
          </FormField>
          <Flex justify="end" gap="2">
            <Dialog.Close>
              <Button type="button" variant="soft" color="gray">
                {t("common.cancel")}
              </Button>
            </Dialog.Close>
            <Button type="submit" disabled={busy || name.trim().length === 0}>
              {t("templates.clone")}
            </Button>
          </Flex>
        </Flex>
      </form>
    </FormDialog>
  );
}
