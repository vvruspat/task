"use client";

import type { TaskSkillApplyPreview, TaskSkillDetail } from "@task/api-client";
import {
  type ApplyForm,
  type CloneTemplateDialog,
  type CreateTemplateDialog,
  type DefinitionForm,
  MessagePanel,
  type MetadataForm,
  TemplateLibrary,
} from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { usePathname, useSearchParams } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { localizeWorkspaceError } from "../lib/i18n/errors";
import {
  isAppliedTaskSkillSummary,
  isTaskSkillApplyPreview,
  isTaskSkillDetail,
  readApiError,
} from "../lib/task-skill-input";
import { useWorkspaceData } from "../lib/use-workspace-data";
import { useWorkspaceSelectionStore } from "../lib/workspace-selection-store";
import { resolveWorkspaceRouteProject } from "../lib/workspace-url";

type Feedback = { color: "green" | "red"; message: string } | null;

export function TemplatesPage(): ReactNode {
  const { t } = useI18n();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedSkillId = searchParams.get("skill");
  const { data, error, loading, refresh } = useWorkspaceData();
  const storedProjectId = useWorkspaceSelectionStore((state) => state.selectedProjectId);
  const selectedProjectId =
    data === null
      ? storedProjectId
      : (resolveWorkspaceRouteProject(
          pathname,
          searchParams.get("project"),
          storedProjectId,
          data.projects,
          data.views,
        )?.id ?? null);
  const [query, setQuery] = useState("");
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [detail, setDetail] = useState<TaskSkillDetail | null>(null);
  const [preview, setPreview] = useState<TaskSkillApplyPreview | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [busy, setBusy] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [cloneOpen, setCloneOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const filteredSkills = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("ru");
    if (needle.length === 0) return data?.taskSkills ?? [];
    return (data?.taskSkills ?? []).filter((skill) =>
      [skill.name, skill.description ?? "", ...skill.aliases]
        .join(" ")
        .toLocaleLowerCase("ru")
        .includes(needle),
    );
  }, [data?.taskSkills, query]);

  useEffect(() => {
    const skills = data?.taskSkills ?? [];
    if (
      selectedSkillId === null &&
      requestedSkillId !== null &&
      skills.some((skill) => skill.id === requestedSkillId)
    ) {
      setSelectedSkillId(requestedSkillId);
      return;
    }
    if (selectedSkillId !== null && skills.some((skill) => skill.id === selectedSkillId)) return;
    setSelectedSkillId(skills.at(0)?.id ?? null);
  }, [data?.taskSkills, requestedSkillId, selectedSkillId]);

  useEffect(() => {
    if (data === null || selectedSkillId === null) {
      setDetail(null);
      return;
    }
    const controller = new AbortController();
    setDetail(null);
    setPreview(null);
    void requestJson(
      `/api/task-skills/${selectedSkillId}?workspaceId=${encodeURIComponent(data.workspace.id)}`,
      { signal: controller.signal },
      isTaskSkillDetail,
      t("templates.loadOneError"),
    )
      .then((result) => setDetail(result))
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === "AbortError") return;
        setFeedback({
          color: "red",
          message: toErrorMessage(requestError, t("templates.actionError")),
        });
      });
    return () => controller.abort();
  }, [data, selectedSkillId, t]);

  if (loading && data === null) return <MessagePanel text={t("templates.loading")} />;
  if (error !== null || data === null)
    return (
      <MessagePanel
        title={t("templates.loadError")}
        text={localizeWorkspaceError(error, t, "templates.backendError")}
        action={{ label: t("common.retry"), onClick: () => void refresh() }}
      />
    );

  const workspaceId = data.workspace.id;
  const runDetailMutation = async (
    method: "PATCH" | "POST",
    body: unknown,
    successMessage: string,
  ): Promise<TaskSkillDetail | null> => {
    if (selectedSkillId === null) return null;
    setBusy(true);
    setFeedback(null);
    try {
      const result = await requestJson(
        `/api/task-skills/${selectedSkillId}`,
        {
          body: JSON.stringify(body),
          headers: { "content-type": "application/json" },
          method,
        },
        isTaskSkillDetail,
        t("templates.invalidUpdate"),
      );
      setDetail(result);
      await refresh();
      setFeedback({ color: "green", message: successMessage });
      return result;
    } catch (mutationError: unknown) {
      setFeedback({
        color: "red",
        message: toErrorMessage(mutationError, t("templates.actionError")),
      });
      return null;
    } finally {
      setBusy(false);
    }
  };

  const saveMetadata: ComponentProps<typeof MetadataForm>["onSave"] = (input) =>
    runDetailMutation(
      "PATCH",
      { action: "metadata", input, workspaceId },
      t("templates.metadataSaved"),
    ).then(() => undefined);
  const saveDefinition: ComponentProps<typeof DefinitionForm>["onSave"] = (subtasks) =>
    runDetailMutation(
      "PATCH",
      {
        action: "definition",
        input: {
          definition: {
            subtasks,
          },
        },
        workspaceId,
      },
      t("templates.versionSaved"),
    ).then(() => undefined);
  const previewTemplate: ComponentProps<typeof ApplyForm>["onPreview"] = async (input) => {
    if (detail === null) return;
    setBusy(true);
    setFeedback(null);
    try {
      const result = await requestJson(
        `/api/task-skills/${detail.id}`,
        {
          body: JSON.stringify({
            action: "preview",
            input,
            workspaceId,
          }),
          headers: { "content-type": "application/json" },
          method: "POST",
        },
        isTaskSkillApplyPreview,
        t("templates.invalidPreview"),
      );
      setPreview(result);
    } catch (previewError: unknown) {
      setFeedback({
        color: "red",
        message: toErrorMessage(previewError, t("templates.actionError")),
      });
    } finally {
      setBusy(false);
    }
  };
  const applyTemplate: ComponentProps<typeof ApplyForm>["onApply"] = async (input) => {
    if (detail === null) return;
    setBusy(true);
    setFeedback(null);
    try {
      const result = await requestJson(
        `/api/task-skills/${detail.id}`,
        {
          body: JSON.stringify({
            action: "apply",
            input,
            workspaceId,
          }),
          headers: { "content-type": "application/json" },
          method: "POST",
        },
        isAppliedTaskSkillSummary,
        t("templates.invalidApply"),
      );
      setPreview(null);
      await refresh();
      setFeedback({
        color: "green",
        message: t("templates.createdFeedback", { count: result.createdCount }),
      });
    } catch (applyError: unknown) {
      setFeedback({
        color: "red",
        message: toErrorMessage(applyError, t("templates.actionError")),
      });
    } finally {
      setBusy(false);
    }
  };
  const createTemplate: ComponentProps<typeof CreateTemplateDialog>["onCreate"] = async (input) => {
    setBusy(true);
    setFeedback(null);
    try {
      const created = await requestJson(
        "/api/task-skills",
        {
          body: JSON.stringify({ input, workspaceId }),
          headers: { "content-type": "application/json" },
          method: "POST",
        },
        isTaskSkillDetail,
        t("templates.invalidCreate"),
      );
      setCreateOpen(false);
      setSelectedSkillId(created.id);
      setDetail(created);
      await refresh();
      setFeedback({ color: "green", message: t("templates.created") });
    } catch (createError: unknown) {
      setFeedback({
        color: "red",
        message: toErrorMessage(createError, t("templates.actionError")),
      });
    } finally {
      setBusy(false);
    }
  };
  const cloneTemplate: ComponentProps<typeof CloneTemplateDialog>["onClone"] = async (input) => {
    const cloned = await runDetailMutation(
      "POST",
      { action: "clone", input, workspaceId },
      t("templates.cloned"),
    );
    if (cloned !== null) {
      setCloneOpen(false);
      setSelectedSkillId(cloned.id);
    }
  };
  const archiveTemplate: () => Promise<void> = async () => {
    if (detail === null) return;
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch(
        `/api/task-skills/${detail.id}?workspaceId=${encodeURIComponent(workspaceId)}`,
        { method: "DELETE" },
      );
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(readApiError(body, t("templates.archiveError")));
      setArchiveOpen(false);
      setSelectedSkillId(null);
      setDetail(null);
      await refresh();
      setFeedback({ color: "green", message: t("templates.archived") });
    } catch (archiveError: unknown) {
      setFeedback({
        color: "red",
        message: toErrorMessage(archiveError, t("templates.actionError")),
      });
    } finally {
      setBusy(false);
    }
  };
  return (
    <TemplateLibrary
      feedback={feedback}
      query={query}
      setQuery={setQuery}
      filteredSkills={filteredSkills}
      selectedSkillId={selectedSkillId}
      onSelect={(id) => {
        setFeedback(null);
        setSelectedSkillId(id);
      }}
      setCreateOpen={setCreateOpen}
      skillCount={data.taskSkills.length}
      detail={detail}
      setCloneOpen={setCloneOpen}
      setArchiveOpen={setArchiveOpen}
      busy={busy}
      members={data.workspace.members}
      preview={preview}
      projects={data.projects}
      selectedProjectId={selectedProjectId}
      createOpen={createOpen}
      cloneOpen={cloneOpen}
      archiveOpen={archiveOpen}
      saveMetadata={saveMetadata}
      saveDefinition={saveDefinition}
      previewTemplate={previewTemplate}
      applyTemplate={applyTemplate}
      createTemplate={createTemplate}
      cloneTemplate={cloneTemplate}
      archiveTemplate={archiveTemplate}
    />
  );
}

async function requestJson<T>(
  url: string,
  init: RequestInit,
  guard: (value: unknown) => value is T,
  fallback: string,
): Promise<T> {
  const response = await fetch(url, init);
  const body: unknown = await response.json();
  if (!response.ok) throw new Error(readApiError(body, fallback));
  if (!guard(body)) throw new Error(fallback);
  return body;
}

function toErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
