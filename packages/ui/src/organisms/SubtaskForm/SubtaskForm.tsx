"use client";

import { Button, Flex, IconButton, Popover, Text, TextField } from "@radix-ui/themes";
import { Plus } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";

export function SubtaskForm({
  open,
  onOpenChange,
  portalContainer,
  saving,
  title,
  setTitle,
  component,
  setComponent,
  error,
  submit,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  portalContainer: HTMLElement | null | undefined;
  saving: boolean;
  title: string;
  setTitle: (value: string) => void;
  component: string;
  setComponent: (value: string) => void;
  error: string | null;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger>
        <IconButton
          size="1"
          variant="ghost"
          aria-label={t("task.addSubtask")}
          title={t("task.addSubtask")}
        >
          <Plus size={16} />
        </IconButton>
      </Popover.Trigger>
      <Popover.Content
        container={portalContainer ?? undefined}
        align="end"
        aria-label={t("task.addSubtask")}
      >
        <form onSubmit={submit}>
          <Flex direction="column" gap="2">
            <TextField.Root
              autoFocus
              required
              aria-label={t("views.subtaskTitle")}
              placeholder={t("views.subtaskTitle")}
              value={title}
              disabled={saving}
              onChange={(event) => setTitle(event.currentTarget.value)}
            />
            <TextField.Root
              aria-label={t("task.component")}
              placeholder={t("task.component")}
              value={component}
              disabled={saving}
              onChange={(event) => setComponent(event.currentTarget.value)}
            />
            {error !== null && (
              <Text color="red" size="2" role="alert">
                {error}
              </Text>
            )}
            <Button type="submit" disabled={saving || !title.trim()}>
              {t("common.add")}
            </Button>
          </Flex>
        </form>
      </Popover.Content>
    </Popover.Root>
  );
}
