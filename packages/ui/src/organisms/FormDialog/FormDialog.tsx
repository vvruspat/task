"use client";
import { Dialog } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  maxWidth = "440px",
  children,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  maxWidth?: string;
  children: ReactNode;
}>): ReactNode {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Content
        maxWidth={maxWidth}
        {...(description === undefined ? { "aria-describedby": undefined } : {})}
      >
        <Dialog.Title>{title}</Dialog.Title>
        {description && (
          <Dialog.Description size="2" color="gray">
            {description}
          </Dialog.Description>
        )}
        {children}
      </Dialog.Content>
    </Dialog.Root>
  );
}
