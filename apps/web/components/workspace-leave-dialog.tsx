"use client";

import { ConfirmationDialog } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";

export function WorkspaceLeaveDialog({
  memberId,
  onLeft,
  onOpenChange,
  open,
  workspaceId,
  workspaceName,
}: Readonly<{
  memberId: string;
  onLeft: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  workspaceId: string;
  workspaceName: string;
}>): ReactNode {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function leaveWorkspace(): Promise<void> {
    if (busy) return;
    setBusy(true);
    setError(null);
    const response = await fetch(
      `/api/workspace/members/${encodeURIComponent(memberId)}?workspaceId=${encodeURIComponent(workspaceId)}`,
      { method: "DELETE" },
    );
    if (!response.ok) {
      setError(await readError(response, t("workspace.leaveError")));
      setBusy(false);
      return;
    }
    onOpenChange(false);
    setBusy(false);
    onLeft();
  }

  return (
    <ConfirmationDialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        onOpenChange(next);
        if (!next) setError(null);
      }}
      title={t("workspace.leaveTitle")}
      description={t("workspace.leaveConfirm", { name: workspaceName })}
      cancelLabel={t("common.cancel")}
      actionLabel={
        <>
          <LogOut size={14} /> {busy ? t("workspace.leaving") : t("workspace.leave")}
        </>
      }
      busy={busy}
      error={error}
      onConfirm={leaveWorkspace}
    />
  );
}

async function readError(response: Response, fallback: string): Promise<string> {
  const value: unknown = await response.json().catch((): null => null);
  return typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
    ? value.error
    : fallback;
}
