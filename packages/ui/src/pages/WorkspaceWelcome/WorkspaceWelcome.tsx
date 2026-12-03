"use client";

import { Button, Flex, Text, TextField } from "@radix-ui/themes";
import type { FormEvent, ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { FormField } from "../../molecules/FormField/FormField.js";
import { CenteredForm } from "../../templates/CenteredForm/CenteredForm.js";

export function WorkspaceWelcome({
  submit,
  error,
  submitting,
}: Readonly<{
  submit: (event: FormEvent<HTMLFormElement>) => void;
  error: string | null;
  submitting: boolean;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <CenteredForm
      title={t("workspace.onboardingTitle")}
      description={t("workspace.onboardingIntro")}
      maxWidth="460px"
      minHeight="70vh"
    >
      <form onSubmit={submit}>
        <Flex direction="column" gap="4">
          <FormField htmlFor="workspaceName" label={t("common.name")}>
            <TextField.Root
              id="workspaceName"
              name="name"
              autoFocus
              maxLength={80}
              placeholder={t("workspace.onboardingPlaceholder")}
              required
            />
          </FormField>
          {error !== null && (
            <Text color="red" size="2" role="alert">
              {error}
            </Text>
          )}
          <Button disabled={submitting} size="3" type="submit">
            {submitting ? t("workspace.creating") : t("workspace.create")}
          </Button>
        </Flex>
      </form>
    </CenteredForm>
  );
}
