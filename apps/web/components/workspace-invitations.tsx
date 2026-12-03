"use client";

import type { WorkspaceInvitation } from "@task/api-client";
import { InvitationPanel } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { type FormEvent, type ReactNode, useCallback, useEffect, useState } from "react";
import { isApiFailure } from "../lib/workspace-contracts";
import { isWorkspaceInvitation, isWorkspaceInvitations } from "../lib/workspace-invitations";

type InvitationRole = "admin" | "guest" | "member";

export function WorkspaceInvitations({
  workspaceId,
}: Readonly<{ workspaceId: string }>): ReactNode {
  const { t } = useI18n();
  const [invitations, setInvitations] = useState<WorkspaceInvitation[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InvitationRole>("member");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    const response = await fetch(
      `/api/workspace/invitations?workspaceId=${encodeURIComponent(workspaceId)}`,
      { cache: "no-store" },
    );
    const body: unknown = await response.json();
    if (!response.ok || isApiFailure(body)) {
      setError(isApiFailure(body) ? body.error : t("invitations.loadError"));
    } else if (isWorkspaceInvitations(body)) {
      setInvitations(body);
      setError(null);
    }
    setLoading(false);
  }, [t, workspaceId]);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSubmitting(true);
    const response = await fetch("/api/workspace/invitations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, role, workspaceId }),
    });
    const body: unknown = await response.json();
    if (!response.ok || isApiFailure(body)) {
      setError(isApiFailure(body) ? body.error : t("invitations.sendError"));
    } else if (isWorkspaceInvitation(body)) {
      setInvitations((current) => [body, ...current]);
      setEmail("");
      setError(null);
    }
    setSubmitting(false);
  };

  const revoke = async (invitationId: string): Promise<void> => {
    setRevokingId(invitationId);
    try {
      const response = await fetch(
        `/api/workspace/invitations/${encodeURIComponent(invitationId)}?workspaceId=${encodeURIComponent(workspaceId)}`,
        { method: "DELETE" },
      );
      const body: unknown = await response.json();
      if (!response.ok || isApiFailure(body)) {
        setError(isApiFailure(body) ? body.error : t("invitations.revokeError"));
        return;
      }
      if (isWorkspaceInvitation(body)) {
        setInvitations((current) =>
          current.map((invitation) => (invitation.id === body.id ? body : invitation)),
        );
        setError(null);
      }
    } catch (_error: unknown) {
      setError(t("invitations.revokeError"));
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <InvitationPanel
      email={email}
      setEmail={setEmail}
      role={role}
      setRole={setRole}
      invitations={invitations}
      loading={loading}
      submitting={submitting}
      revokingId={revokingId}
      revoke={revoke}
      submit={submit}
      error={error}
    />
  );
}
