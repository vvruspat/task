"use client";

import type { WorkspaceSummary } from "@task/api-client";
import { NewWorkspaceForm } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { type FormEvent, type ReactNode, useState } from "react";
import { readCreatedWorkspace, readWorkspaceCreateError } from "../lib/workspace-create";

export function WorkspaceCreateDialog({
  onCreated,
  onOpenChange,
  open,
}: Readonly<{
  onCreated: (workspace: Pick<WorkspaceSummary, "id" | "slug">) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}>): ReactNode {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const normalizedName = name.trim();
    if (normalizedName.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/workspace", {
        body: JSON.stringify({ name: normalizedName }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const body: unknown = await response.json().catch((): null => null);
      if (!response.ok) {
        setError(readWorkspaceCreateError(body, t("workspace.createError")));
        return;
      }
      const workspace = readCreatedWorkspace(body);
      if (workspace === null) {
        setError(t("workspace.createError"));
        return;
      }
      setName("");
      onOpenChange(false);
      onCreated(workspace);
    } catch {
      setError(t("auth.unreachable"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <NewWorkspaceForm
      open={open}
      onOpenChange={onOpenChange}
      name={name}
      setName={setName}
      error={error}
      submitting={submitting}
      submit={submit}
    />
  );
}
