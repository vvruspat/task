"use client";

import { Button, Dialog, Flex, Text, TextField } from "@radix-ui/themes";
import type { FormEvent, ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { FormDialog } from "../../organisms/FormDialog/FormDialog.js";

export function NewWorkspaceForm({
  open,
  onOpenChange,
  name,
  setName,
  error,
  submitting,
  submit,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  setName: (value: string) => void;
  error: string | null;
  submitting: boolean;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      maxWidth="440px"
      title={t("workspace.createNew")}
      description={t("workspace.createHint")}
    >
      <form onSubmit={(event) => void submit(event)}>
        <Flex direction="column" gap="3" mt="4">
          <label htmlFor="new-workspace-name">
            <Text as="div" mb="1" size="2" weight="medium">
              {t("common.name")}
            </Text>
            <TextField.Root
              autoFocus
              id="new-workspace-name"
              maxLength={80}
              placeholder={t("workspace.onboardingPlaceholder")}
              required
              value={name}
              onChange={(event) => setName(event.currentTarget.value)}
            />
          </label>
          {error !== null && (
            <Text color="red" size="2" role="alert">
              {error}
            </Text>
          )}
          <Flex justify="end" gap="2">
            <Dialog.Close>
              <Button type="button" variant="soft" color="gray">
                {t("common.cancel")}
              </Button>
            </Dialog.Close>
            <Button disabled={submitting || name.trim().length === 0} type="submit">
              {submitting ? t("workspace.creating") : t("common.create")}
            </Button>
          </Flex>
        </Flex>
      </form>
    </FormDialog>
  );
}
