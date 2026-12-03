"use client";

import { DeletionPanel } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { readApiError } from "../lib/task-skill-input";
import { useWorkspaceSelectionStore } from "../lib/workspace-selection-store";
import { workspacePageHref } from "../lib/workspace-url";

type ProjectDangerZoneProps = {
  projectId: string;
  projectTitle: string;
  refresh: () => Promise<void>;
  workspaceId: string;
  workspaceSlug: string;
};

export function ProjectDangerZone({
  projectId,
  projectTitle,
  refresh,
  workspaceId,
  workspaceSlug,
}: Readonly<ProjectDangerZoneProps>): ReactNode {
  const { t } = useI18n();
  const router = useRouter();
  const setSelectedProjectId = useWorkspaceSelectionStore((state) => state.setSelectedProjectId);
  async function deleteProject(): Promise<void> {
    const response = await fetch(
      `/api/projects/${encodeURIComponent(projectId)}?workspaceId=${encodeURIComponent(workspaceId)}`,
      { method: "DELETE" },
    );
    if (!response.ok) {
      throw new Error(
        readApiError(await response.json().catch((): null => null), t("project.deleteError")),
      );
    }
    setSelectedProjectId(null);
    router.replace(workspacePageHref(workspaceSlug, "projects"));
    await refresh();
    router.refresh();
  }

  return (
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
      onConfirm={deleteProject}
    />
  );
}
