"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { Theme } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function LayerDialog({
  open,
  onOpenChange,
  className,
  overlayClassName,
  title,
  titleClassName,
  description,
  children,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className: string;
  overlayClassName: string;
  title: string;
  titleClassName?: string;
  description?: string;
  children: ReactNode;
}>): ReactNode {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Theme className="kit-portal">
          <Dialog.Overlay className={overlayClassName} />
          <Dialog.Content
            className={className}
            {...(description === undefined ? { "aria-describedby": undefined } : {})}
          >
            <Dialog.Title className={titleClassName}>{title}</Dialog.Title>
            {description !== undefined && <Dialog.Description>{description}</Dialog.Description>}
            {children}
          </Dialog.Content>
        </Theme>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export { Close as LayerDialogClose } from "@radix-ui/react-dialog";
