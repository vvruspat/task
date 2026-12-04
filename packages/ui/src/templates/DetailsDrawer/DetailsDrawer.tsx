"use client";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { IconButton, Theme } from "@radix-ui/themes";
import { X } from "lucide-react";
import { type ReactNode, useState } from "react";
export function DetailsDrawer({
  open,
  title,
  description,
  closeLabel,
  onClose,
  action,
  children,
}: Readonly<{
  open: boolean;
  title: string;
  description: string;
  closeLabel: string;
  onClose: () => void;
  action?: ReactNode;
  children: (portal: HTMLDivElement | null) => ReactNode;
}>): ReactNode {
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <Theme className="kit-portal">
          <DialogPrimitive.Overlay className="task-drawer-overlay" />
          <DialogPrimitive.Content className="task-drawer">
            <header className="task-drawer-header">
              <div>
                <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
                <DialogPrimitive.Description>{description}</DialogPrimitive.Description>
              </div>
              <div className="task-drawer-actions">
                {action}
                <DialogPrimitive.Close asChild>
                  <IconButton variant="ghost" color="gray" aria-label={closeLabel}>
                    <X size={18} />
                  </IconButton>
                </DialogPrimitive.Close>
              </div>
            </header>
            {open && <div className="task-drawer-body">{children(portalContainer)}</div>}
            <div className="task-drawer-portals" ref={setPortalContainer} />
          </DialogPrimitive.Content>
        </Theme>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
