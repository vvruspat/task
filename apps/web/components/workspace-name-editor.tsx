"use client";

import { NameEditor } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { updateWorkspaceData } from "../lib/use-workspace-data";

export function WorkspaceNameEditor({
  name,
  workspaceId,
}: {
  name: string;
  workspaceId: string;
}): ReactNode {
  const { t } = useI18n();
  const [value, setValue] = useState(name);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setValue(name);
  }, [name]);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const nextName = value.trim();
    if (nextName.length === 0 || nextName === name) return;
    setError(null);
    setSaving(true);
    try {
      const response = await fetch("/api/workspace", {
        body: JSON.stringify({ name: nextName, workspaceId }),
        headers: { "content-type": "application/json" },
        method: "PATCH",
      });
      const body: unknown = await response.json().catch((): null => null);
      if (!response.ok) {
        setError(readError(body, t("workspace.renameError")));
        return;
      }
      updateWorkspaceData((current) => ({
        ...current,
        availableWorkspaces: current.availableWorkspaces.map((workspace) =>
          workspace.id === workspaceId ? { ...workspace, name: nextName } : workspace,
        ),
        workspace: { ...current.workspace, name: nextName },
      }));
      setSaved(true);
    } catch {
      setError(t("auth.unreachable"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <NameEditor
      value={value}
      name={name}
      saved={saved}
      saving={saving}
      error={error}
      onChange={(next) => {
        setValue(next);
        setSaved(false);
      }}
      submit={submit}
    />
  );
}

function readError(value: unknown, fallback: string): string {
  return typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
    ? value.error
    : fallback;
}
