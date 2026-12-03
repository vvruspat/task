"use client";

import { DeletionPanel } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { readApiError } from "../lib/task-skill-input";
import { notifyWorkspaceDataChanged } from "../lib/use-workspace-data";
import { useWorkspaceSelectionStore } from "../lib/workspace-selection-store";
import { workspacePageHref } from "../lib/workspace-url";

type WorkspaceDangerZoneProps = {
  workspaceId: string;
  workspaceName: string;
  fallbackWorkspaceSlug: string | null;
};

export function WorkspaceDangerZone({
  workspaceId,
  workspaceName,
  fallbackWorkspaceSlug,
}: Readonly<WorkspaceDangerZoneProps>): ReactNode {
  const { t } = useI18n();
  const router = useRouter();
  const setSelectedProjectId = useWorkspaceSelectionStore((state) => state.setSelectedProjectId);
  const setSelectedWorkspaceId = useWorkspaceSelectionStore(
    (state) => state.setSelectedWorkspaceId,
  );
  async function deleteWorkspace(): Promise<void> {
    const response = await fetch("/api/workspace", {
      body: JSON.stringify({ workspaceId }),
      headers: { "content-type": "application/json" },
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error(
        readApiError(await response.json().catch((): null => null), t("workspace.deleteError")),
      );
    }

    setSelectedProjectId(null);
    setSelectedWorkspaceId(null);
    router.replace(
      fallbackWorkspaceSlug === null ? "/agent" : workspacePageHref(fallbackWorkspaceSlug, "agent"),
    );
    notifyWorkspaceDataChanged();
    router.refresh();
  }

  return (
    <DeletionPanel
      name={workspaceName}
      title={t("workspace.deleteTitle")}
      description={t("workspace.deleteDescription")}
      dialogTitle={t("workspace.deleteConfirm", { name: workspaceName })}
      instruction={t("workspace.deleteInstruction")}
      inputLabel={t("workspace.deleteInput")}
      cancelLabel={t("common.cancel")}
      confirmLabel={t("common.deleteForever")}
      pendingLabel={t("workspace.deleting")}
      errorLabel={t("workspace.deleteError")}
      onConfirm={deleteWorkspace}
    />
  );
}
