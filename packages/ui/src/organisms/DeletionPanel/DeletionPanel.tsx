"use client";
import { Button, Card, Flex, Text, TextField } from "@radix-ui/themes";
import { Trash2 } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { ConfirmationDialog } from "../ConfirmationDialog/ConfirmationDialog.js";

type DeletionPanelProps = Readonly<{
  name: string;
  title: string;
  description: string;
  dialogTitle: string;
  instruction: string;
  inputLabel: string;
  cancelLabel: string;
  confirmLabel: string;
  pendingLabel: string;
  errorLabel: string;
  onConfirm: () => Promise<void>;
}>;
export function DeletionPanel({
  name,
  title,
  description,
  dialogTitle,
  instruction,
  inputLabel,
  cancelLabel,
  confirmLabel,
  pendingLabel,
  errorLabel,
  onConfirm,
}: DeletionPanelProps): ReactNode {
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);
  const confirmed = confirmation.trim() === name;
  function changeOpen(nextOpen: boolean): void {
    if (pending.current) return;
    setOpen(nextOpen);
    setError(null);
    setConfirmation("");
  }
  async function confirm(): Promise<void> {
    if (!confirmed || pending.current) return;
    pending.current = true;
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      setOpen(false);
      setConfirmation("");
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : errorLabel);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <Card className="panel project-danger-zone">
      <Flex align="center" justify="between" gap="4" wrap="wrap">
        <div>
          <Text as="div" size="3" weight="bold" color="red">
            {title}
          </Text>
          <Text as="div" size="2" color="gray">
            {description}
          </Text>
        </div>
        <ConfirmationDialog
          open={open}
          onOpenChange={changeOpen}
          trigger={
            <Button color="red" variant="soft">
              <Trash2 size={14} />
              {title}
            </Button>
          }
          title={dialogTitle}
          description={instruction}
          busy={busy}
          disabled={!confirmed}
          onConfirm={() => void confirm()}
          actionLabel={busy ? pendingLabel : confirmLabel}
          cancelLabel={cancelLabel}
          error={error}
          maxWidth="480px"
        >
          <TextField.Root
            autoFocus
            aria-label={inputLabel}
            placeholder={name}
            value={confirmation}
            disabled={busy}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </ConfirmationDialog>
      </Flex>
    </Card>
  );
}
