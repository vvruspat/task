"use client";
import { AlertDialog, Button, Flex, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function ConfirmationDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  error,
  cancelLabel,
  actionLabel,
  onConfirm,
  disabled = false,
  busy = false,
  closeOnConfirm = false,
  container,
  maxWidth = "440px",
}: Readonly<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
  error?: string | null;
  cancelLabel: string;
  actionLabel: ReactNode;
  onConfirm: () => void;
  disabled?: boolean;
  busy?: boolean;
  closeOnConfirm?: boolean;
  container?: HTMLElement | null;
  maxWidth?: string;
}>): ReactNode {
  const action = (
    <Button color="red" disabled={busy || disabled} onClick={onConfirm}>
      {actionLabel}
    </Button>
  );
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <AlertDialog.Trigger>{trigger}</AlertDialog.Trigger>}
      <AlertDialog.Content container={container ?? undefined} maxWidth={maxWidth}>
        <AlertDialog.Title>{title}</AlertDialog.Title>
        <AlertDialog.Description size="2">{description}</AlertDialog.Description>
        <Flex direction="column" gap="3" mt="4">
          {children}
          {error && (
            <Text color="red" size="2" role="alert">
              {error}
            </Text>
          )}
          <Flex justify="end" gap="3">
            <AlertDialog.Cancel>
              <Button color="gray" variant="soft" disabled={busy}>
                {cancelLabel}
              </Button>
            </AlertDialog.Cancel>
            {closeOnConfirm ? <AlertDialog.Action>{action}</AlertDialog.Action> : action}
          </Flex>
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
