"use client";

import { Box, Button, Flex, Text, TextField } from "@radix-ui/themes";
import type { FormEvent, ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";

export function NameEditor({
  value,
  name,
  saved,
  saving,
  error,
  onChange,
  submit,
}: Readonly<{
  value: string;
  name: string;
  saved: boolean;
  saving: boolean;
  error: string | null;
  onChange: (value: string) => void;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <form onSubmit={submit}>
      <label htmlFor="workspace-settings-name">
        <Text as="div" size="2" weight="medium">
          {t("common.name")}
        </Text>
      </label>
      <Flex align="center" gap="2">
        <Box flexGrow="1">
          <TextField.Root
            id="workspace-settings-name"
            maxLength={80}
            required
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        </Box>
        <Button
          disabled={saving || value.trim().length === 0 || value.trim() === name}
          type="submit"
        >
          {saving
            ? t("common.saving")
            : saved && value.trim() === name
              ? t("common.saved")
              : t("common.save")}
        </Button>
      </Flex>
      {error !== null && (
        <Text as="p" color="red" mt="2" size="2" role="alert">
          {error}
        </Text>
      )}
    </form>
  );
}
