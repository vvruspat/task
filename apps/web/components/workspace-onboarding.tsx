"use client";

import { WorkspaceWelcome } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { type FormEvent, type ReactNode, useState } from "react";
import { readWorkspaceCreateError } from "../lib/workspace-create";

export function WorkspaceOnboarding({ refresh }: { refresh: () => Promise<void> }): ReactNode {
  const { t } = useI18n();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/workspace", {
        body: JSON.stringify({ name: String(form.get("name") ?? "") }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const body: unknown = await response.json().catch((): null => null);
      if (!response.ok) {
        setError(readWorkspaceCreateError(body, t("workspace.createError")));
        return;
      }
      await refresh();
    } catch {
      setError(t("auth.unreachable"));
    } finally {
      setSubmitting(false);
    }
  }

  return <WorkspaceWelcome submit={submit} error={error} submitting={submitting} />;
}
