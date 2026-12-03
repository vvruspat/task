"use client";

import { MemberTable } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import type { ReactNode } from "react";
import { useState } from "react";
import { updateWorkspaceData } from "../lib/use-workspace-data";
import { canManageWorkspaceMember, type WorkspaceBootstrap } from "../lib/workspace-contracts";

type WorkspaceMember = WorkspaceBootstrap["workspace"]["members"][number];
type AssignableRole = Exclude<WorkspaceMember["role"], "owner">;

export function WorkspaceMembersManager({
  currentMember,
  members,
  workspaceId,
}: Readonly<{
  currentMember: WorkspaceMember;
  members: WorkspaceMember[];
  workspaceId: string;
}>): ReactNode {
  const { t } = useI18n();
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function updateRole(member: WorkspaceMember, role: AssignableRole): Promise<void> {
    if (!canManageWorkspaceMember(currentMember, member) || busyMemberId !== null) return;
    setBusyMemberId(member.id);
    setError(null);
    const response = await fetch(`/api/workspace/members/${encodeURIComponent(member.id)}`, {
      body: JSON.stringify({ role, workspaceId }),
      headers: { "content-type": "application/json" },
      method: "PATCH",
    });
    if (!response.ok) {
      setError(await readError(response, t("workspace.memberRoleError")));
      setBusyMemberId(null);
      return;
    }
    updateWorkspaceData((current) => ({
      ...current,
      workspace: {
        ...current.workspace,
        members: current.workspace.members.map((item) =>
          item.id === member.id ? { ...item, role } : item,
        ),
      },
    }));
    setBusyMemberId(null);
  }

  async function removeMember(member: WorkspaceMember): Promise<void> {
    if (!canManageWorkspaceMember(currentMember, member) || busyMemberId !== null) return;
    setBusyMemberId(member.id);
    setError(null);
    const response = await fetch(
      `/api/workspace/members/${encodeURIComponent(member.id)}?workspaceId=${encodeURIComponent(workspaceId)}`,
      { method: "DELETE" },
    );
    if (!response.ok) {
      setError(await readError(response, t("workspace.memberRemoveError")));
      setBusyMemberId(null);
      return;
    }
    updateWorkspaceData((current) => ({
      ...current,
      workspace: {
        ...current.workspace,
        members: current.workspace.members.filter((item) => item.id !== member.id),
      },
    }));
    setBusyMemberId(null);
  }

  return (
    <MemberTable
      members={members}
      canManage={(member) => canManageWorkspaceMember(currentMember, member)}
      updateRole={updateRole}
      removeMember={removeMember}
      busyMemberId={busyMemberId}
      error={error}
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
