"use client";

import { Button, ConfirmationDialog, DeletionPanel, Flex } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { readApiError } from "../lib/task-skill-input";
import { useWorkspaceSelectionStore } from "../lib/workspace-selection-store";
import { workspacePageHref } from "../lib/workspace-url";

type ProjectDangerZoneProps = {
  canDelete: boolean;
  hasLeft: boolean;
  projectId: string;
  projectTitle: string;
  refresh: () => Promise<void>;
  workspaceId: string;
  workspaceSlug: string;
};

export function ProjectDangerZone({
  canDelete,
  hasLeft,
  projectId,
  projectTitle,
  refresh,
  workspaceId,
  workspaceSlug,
}: Readonly<ProjectDangerZoneProps>): ReactNode {
  const { t } = useI18n();
  const router = useRouter();
  const setSelectedProjectId = useWorkspaceSelectionStore((state) => state.setSelectedProjectId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const participationLabel = t(hasLeft ? "project.join" : "project.leave");

  async function performAction(action: "delete" | "join" | "leave"): Promise<void> {
    const suffix = action === "delete" ? "" : "/participation";
    const response = await fetch(
      `/api/projects/${encodeURIComponent(projectId)}${suffix}?workspaceId=${encodeURIComponent(workspaceId)}`,
      { method: action === "join" ? "PUT" : "DELETE" },
    );
    if (!response.ok) {
      throw new Error(
        readApiError(
          await response.json().catch((): null => null),
          t(action === "delete" ? "project.deleteError" : "project.participationError"),
        ),
      );
    }
    setSelectedProjectId(null);
    router.replace(workspacePageHref(workspaceSlug, "projects"));
    await refresh();
    router.refresh();
  }

  return (
    <Flex direction="column" gap="3" align="start">
      {!canDelete && (
        <ConfirmationDialog
          open={dialogOpen}
          onOpenChange={(open) => {
            if (!busy) {
              setDialogOpen(open);
              setError(null);
            }
          }}
          trigger={<Button variant="soft">{participationLabel}</Button>}
          title={participationLabel}
          description={t(hasLeft ? "project.joinConfirm" : "project.leaveConfirm", {
            name: projectTitle,
          })}
          cancelLabel={t("common.cancel")}
          actionLabel={participationLabel}
          busy={busy}
          error={error}
          onConfirm={async () => {
            if (busy) return;
            setBusy(true);
            setError(null);
            try {
              await performAction(hasLeft ? "join" : "leave");
              setDialogOpen(false);
            } catch (cause: unknown) {
              setError(cause instanceof Error ? cause.message : t("project.participationError"));
            } finally {
              setBusy(false);
            }
          }}
        />
      )}
      {canDelete && (
        <DeletionPanel
          name={projectTitle}
          title={t("project.deleteTitle")}
          description={t("project.deleteDescription")}
          dialogTitle={t("project.deleteConfirm", { name: projectTitle })}
          instruction={t("project.deleteInstruction")}
          inputLabel={t("project.deleteInput")}
          cancelLabel={t("common.cancel")}
          confirmLabel={t("common.deleteForever")}
          pendingLabel={t("workspace.deleting")}
          errorLabel={t("project.deleteError")}
          onConfirm={() => performAction("delete")}
        />
      )}
    </Flex>
  );
}
