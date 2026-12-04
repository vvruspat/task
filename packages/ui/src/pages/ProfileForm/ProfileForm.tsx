"use client";
import {
  Box,
  Button,
  Callout,
  Card,
  Flex,
  Heading,
  Select,
  Text,
  TextField,
} from "@radix-ui/themes";
import type { FormEvent, ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import type { LocalePreference } from "../../i18n/locale.js";

export function ProfileForm({
  email,
  displayName,
  setDisplayName,
  locale,
  setLocale,
  feedback,
  saving,
  submit,
}: Readonly<{
  email: string | null;
  displayName: string;
  setDisplayName: (value: string) => void;
  locale: LocalePreference;
  setLocale: (value: LocalePreference) => void;
  feedback: { error: boolean; message: string } | null;
  saving: boolean;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <Flex direction="column" gap="4" p="5">
      <div>
        <Heading size="6">{t("profile.title")}</Heading>
        <Text color="gray">{t("profile.subtitle")}</Text>
      </div>
      <Box maxWidth="640px" width="100%">
        <Card size="3">
          <form onSubmit={(event) => void submit(event)}>
            <Flex direction="column" gap="4">
              <div>
                <Text as="div" size="2" weight="medium">
                  <label htmlFor="profile-display-name">{t("profile.displayName")}</label>
                </Text>
                <TextField.Root
                  autoComplete="name"
                  disabled={email === null}
                  id="profile-display-name"
                  maxLength={100}
                  required
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                />
              </div>
              <div>
                <Text as="div" size="2" weight="medium">
                  <label htmlFor="profile-email">{t("common.email")}</label>
                </Text>
                <TextField.Root disabled id="profile-email" value={email ?? ""} />
              </div>
              <div>
                <Text as="div" size="2" weight="medium">
                  <label htmlFor="profile-language">{t("profile.language")}</label>
                </Text>
                <Select.Root value={locale} onValueChange={readLocalePreference(setLocale)}>
                  <Select.Trigger id="profile-language" />
                  <Select.Content>
                    <Select.Item value="system">{t("profile.languageSystem")}</Select.Item>
                    <Select.Item value="en">{t("profile.languageEnglish")}</Select.Item>
                    <Select.Item value="ru">{t("profile.languageRussian")}</Select.Item>
                  </Select.Content>
                </Select.Root>
                <Text as="div" color="gray" size="1">
                  {t("profile.languageHint")}
                </Text>
              </div>
              {feedback !== null && (
                <Callout.Root color={feedback.error ? "red" : "green"}>
                  <Callout.Text>{feedback.message}</Callout.Text>
                </Callout.Root>
              )}
              <Button disabled={saving || email === null} type="submit">
                {saving ? t("common.saving") : t("common.save")}
              </Button>
            </Flex>
          </form>
        </Card>
      </Box>
    </Flex>
  );
}
function readLocalePreference(
  setLocale: (locale: LocalePreference) => void,
): (value: string) => void {
  return (value: string): void => {
    if (value === "system" || value === "en" || value === "ru") setLocale(value);
  };
}
