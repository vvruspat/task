"use client";

import { Button, Flex, Text, TextField, Link as UiLink } from "@radix-ui/themes";
import type { FormEvent, ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { FormField } from "../../molecules/FormField/FormField.js";
import { CenteredForm } from "../../templates/CenteredForm/CenteredForm.js";

export function AccountForm({
  register,
  email,
  emailReadOnly,
  submitting,
  error,
  setEmail,
  submit,
  accountLink,
}: Readonly<{
  register: boolean;
  email: string;
  emailReadOnly: boolean;
  submitting: boolean;
  error: string | null;
  setEmail: (value: string) => void;
  submit: (event: FormEvent<HTMLFormElement>) => void;
  accountLink: ReactNode;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <CenteredForm
      title={register ? t("auth.createAccount") : t("auth.loginTitle")}
      description={register ? t("auth.createAccountIntro") : t("auth.loginIntro")}
    >
      <form onSubmit={submit}>
        <Flex direction="column" gap="4">
          {register && (
            <FormField htmlFor="displayName" label={t("common.name")}>
              <TextField.Root
                id="displayName"
                name="displayName"
                autoComplete="name"
                required
                maxLength={100}
              />
            </FormField>
          )}
          <FormField htmlFor="email" label={t("common.email")}>
            <TextField.Root
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={320}
              readOnly={emailReadOnly}
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
            />
          </FormField>
          <FormField htmlFor="password" label={t("common.password")}>
            <TextField.Root
              id="password"
              name="password"
              type="password"
              autoComplete={register ? "new-password" : "current-password"}
              required
              minLength={8}
              maxLength={128}
            />
          </FormField>
          {error !== null && (
            <Text color="red" size="2" role="alert">
              {error}
            </Text>
          )}
          <Button type="submit" size="3" disabled={submitting}>
            {submitting ? t("auth.submitting") : register ? t("auth.register") : t("auth.login")}
          </Button>
        </Flex>
      </form>
      <Text align="center" color="gray" size="2">
        {register ? `${t("auth.haveAccount")} ` : `${t("auth.needAccount")} `}
        <UiLink asChild>{accountLink}</UiLink>
      </Text>
    </CenteredForm>
  );
}
