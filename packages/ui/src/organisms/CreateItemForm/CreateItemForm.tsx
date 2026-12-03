"use client";
import { Button, IconButton, Select, TextArea, TextField } from "@radix-ui/themes";
import type { ProjectSummary, WorkspaceMember, WorkspaceStatus } from "@task/api-client";
import {
  ChevronRight,
  FolderKanban,
  Layers3,
  ListTodo,
  Plus,
  UserRound,
  Workflow,
  X,
} from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { TaskStatusIndicator } from "../../atoms/TaskStatusIndicator/TaskStatusIndicator.js";
import { useI18n } from "../../i18n/i18n.js";
import type { MessageKey } from "../../i18n/messages.js";
import { LabelPicker } from "../../molecules/LabelPicker/LabelPicker.js";
import { LayerDialog } from "../../organisms/LayerDialog/LayerDialog.js";
import { LayerDialogClose } from "../LayerDialog/LayerDialog.js";
export type CreateKind = "project" | "skill" | "task";
export const noProjectValue = "none";
export const defaultStatusValue = "default";
export const unassignedValue = "none";
export function CreateItemForm({
  open,
  setOpen,
  kind,
  setKind,
  title,
  setTitle,
  description,
  setDescription,
  contextError,
  error,
  resolvedStatusValue,
  setStatusValue,
  selectedStatus,
  statusOptions,
  projectValue,
  changeProject,
  projects,
  assigneeValue,
  setAssigneeValue,
  members,
  labels,
  setLabels,
  workspaceLabels,
  submitting,
  submit,
}: Readonly<{
  open: boolean;
  setOpen: (open: boolean) => void;
  kind: CreateKind;
  setKind: (kind: CreateKind) => void;
  title: string;
  setTitle: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  contextError: string | null;
  error: string | null;
  resolvedStatusValue: string;
  setStatusValue: (value: string) => void;
  selectedStatus: Pick<WorkspaceStatus, "name" | "color"> | undefined;
  statusOptions: readonly Pick<WorkspaceStatus, "id" | "name" | "color">[];
  projectValue: string;
  changeProject: (value: string) => void;
  projects: readonly Pick<ProjectSummary, "id" | "title">[];
  assigneeValue: string;
  setAssigneeValue: (value: string) => void;
  members: readonly Pick<WorkspaceMember, "userId" | "displayName">[];
  labels: string[];
  setLabels: (labels: string[]) => void;
  workspaceLabels: string[];
  submitting: boolean;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}>): ReactNode {
  const { t } = useI18n();
  const copy = createDialogCopy(kind);
  return (
    <LayerDialog
      open={open}
      onOpenChange={setOpen}
      overlayClassName="create-dialog-overlay"
      className="create-dialog"
      title={t(copy.titlePlaceholder)}
      titleClassName="create-dialog-accessible-title"
    >
      <div className="create-dialog-heading">
        <div className="create-dialog-context">
          <Select.Root
            value={kind}
            onValueChange={(value) => {
              if (isCreateKind(value)) setKind(value);
            }}
          >
            <Select.Trigger className="create-kind-trigger" variant="ghost" />
            <Select.Content className="create-dialog-select-content">
              <Select.Item value="task">
                <span className="create-select-option">
                  <ListTodo size={14} /> <span>{t("create.issue")}</span>
                </span>
              </Select.Item>
              <Select.Item value="project">
                <span className="create-select-option">
                  <FolderKanban size={14} /> <span>{t("common.project")}</span>
                </span>
              </Select.Item>
              <Select.Item value="skill">
                <span className="create-select-option">
                  <Workflow size={14} /> <span>{t("common.template")}</span>
                </span>
              </Select.Item>
            </Select.Content>
          </Select.Root>
          <ChevronRight aria-hidden="true" className="create-context-separator" size={14} />
          <span className="create-context-label">{t(copy.contextLabel)}</span>
        </div>
        <LayerDialogClose asChild>
          <IconButton aria-label={t("common.close")} color="gray" size="1" variant="ghost">
            <X size={16} />
          </IconButton>
        </LayerDialogClose>
      </div>

      <form onSubmit={(event) => void submit(event)}>
        <TextField.Root
          autoFocus
          className="create-title-input"
          placeholder={t(copy.titlePlaceholder)}
          size="3"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <TextArea
          className="create-description-input"
          placeholder={t("create.addDescription")}
          resize="vertical"
          size="2"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        {contextError !== null && (
          <p className="form-error" role="alert">
            {contextError}
          </p>
        )}
        {error !== null && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {kind === "task" && (
          <div className="create-property-row">
            <Select.Root value={resolvedStatusValue} onValueChange={setStatusValue}>
              <Select.Trigger className="create-property-trigger" variant="soft">
                <span className="create-select-option">
                  <TaskStatusIndicator color={selectedStatus?.color} size="sm" />
                  <span>{selectedStatus?.name ?? t("common.backlog")}</span>
                </span>
              </Select.Trigger>
              <Select.Content className="create-dialog-select-content">
                {statusOptions.length === 0 ? (
                  <Select.Item value={defaultStatusValue}>
                    <span className="create-select-option">
                      <TaskStatusIndicator size="sm" /> <span>{t("common.backlog")}</span>
                    </span>
                  </Select.Item>
                ) : (
                  statusOptions.map((status) => (
                    <Select.Item key={status.id} value={status.id}>
                      <span className="create-select-option">
                        <TaskStatusIndicator color={status.color} size="sm" />
                        <span>{status.name}</span>
                      </span>
                    </Select.Item>
                  ))
                )}
              </Select.Content>
            </Select.Root>
            <Select.Root value={projectValue} onValueChange={changeProject}>
              <Select.Trigger className="create-project-trigger" variant="soft" />
              <Select.Content className="create-dialog-select-content">
                <Select.Item value={noProjectValue}>
                  <span className="create-select-option">
                    <Layers3 size={14} /> <span>{t("create.noProject")}</span>
                  </span>
                </Select.Item>
                {projects.map((project) => (
                  <Select.Item key={project.id} value={project.id}>
                    <span className="create-select-option">
                      <FolderKanban size={14} /> <span>{project.title}</span>
                    </span>
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
            <Select.Root value={assigneeValue} onValueChange={setAssigneeValue}>
              <Select.Trigger className="create-property-trigger" variant="soft" />
              <Select.Content className="create-dialog-select-content">
                <Select.Item value={unassignedValue}>
                  <span className="create-select-option">
                    <UserRound size={14} /> <span>{t("common.notAssigned")}</span>
                  </span>
                </Select.Item>
                {members.map((member) => (
                  <Select.Item key={member.userId} value={member.userId}>
                    <span className="create-select-option">
                      <UserRound size={14} /> <span>{member.displayName}</span>
                    </span>
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
            <LabelPicker compact selected={labels} options={workspaceLabels} onChange={setLabels} />
          </div>
        )}
        <div className="create-dialog-footer">
          <span className="create-shortcut-hint">{t("create.shortcut")}</span>
          <div className="dialog-actions">
            <Button type="submit" disabled={submitting || title.trim().length === 0}>
              <Plus size={14} />
              {submitting ? t("workspace.creating") : t(copy.action)}
            </Button>
          </div>
        </div>
      </form>
    </LayerDialog>
  );
}
function isCreateKind(value: string): value is CreateKind {
  return value === "project" || value === "skill" || value === "task";
}

function createDialogCopy(kind: CreateKind): {
  action: MessageKey;
  contextLabel: MessageKey;
  titlePlaceholder: MessageKey;
} {
  if (kind === "project") {
    return {
      action: "create.projectAction",
      contextLabel: "create.newProject",
      titlePlaceholder: "create.newProject",
    };
  }
  if (kind === "skill") {
    return {
      action: "create.templateAction",
      contextLabel: "create.newTemplate",
      titlePlaceholder: "create.newTemplate",
    };
  }
  return {
    action: "create.issueAction",
    contextLabel: "create.newIssue",
    titlePlaceholder: "create.newIssue",
  };
}
