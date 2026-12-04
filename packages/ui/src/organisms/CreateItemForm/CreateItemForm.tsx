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
  componentPicker,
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
  componentPicker?: {
    value: string | null;
    options: readonly string[];
    onChange: (value: string | null) => void;
  };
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
            <CreatePropertySelect
              label={t("common.status")}
              value={resolvedStatusValue}
              onChange={setStatusValue}
              options={(statusOptions.length
                ? statusOptions
                : [{ id: defaultStatusValue, color: null, name: t("common.backlog") }]
              ).map((status) => ({
                value: status.id,
                label: status.name,
                icon: <TaskStatusIndicator color={status.color} size="sm" />,
              }))}
              trigger={
                <span className="create-select-option">
                  <TaskStatusIndicator color={selectedStatus?.color} size="sm" />
                  <span>{selectedStatus?.name ?? t("common.backlog")}</span>
                </span>
              }
            />
            <CreatePropertySelect
              label={t("common.project")}
              value={projectValue}
              onChange={changeProject}
              className="create-project-trigger"
              options={[
                {
                  value: noProjectValue,
                  label: t("create.noProject"),
                  icon: <Layers3 size={14} />,
                },
                ...projects.map((project) => ({
                  value: project.id,
                  label: project.title,
                  icon: <FolderKanban size={14} />,
                })),
              ]}
            />
            <CreatePropertySelect
              label={t("task.assignee")}
              value={assigneeValue}
              onChange={setAssigneeValue}
              options={[
                {
                  value: unassignedValue,
                  label: t("common.notAssigned"),
                  icon: <UserRound size={14} />,
                },
                ...members.map((member) => ({
                  value: member.userId,
                  label: member.displayName,
                  icon: <UserRound size={14} />,
                })),
              ]}
            />
            {componentPicker && (
              <LabelPicker
                compact
                field="component"
                selected={componentPicker.value}
                options={componentPicker.options}
                onChange={componentPicker.onChange}
              />
            )}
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

function CreatePropertySelect({
  label,
  value,
  onChange,
  options,
  className = "create-property-trigger",
  trigger,
}: Readonly<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string; icon: ReactNode }[];
  className?: string;
  trigger?: ReactNode;
}>): ReactNode {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger aria-label={label} className={className} variant="soft">
        {trigger}
      </Select.Trigger>
      <Select.Content className="create-dialog-select-content">
        {options.map((option) => (
          <Select.Item key={option.value} value={option.value}>
            <span className="create-select-option">
              {option.icon}
              <span>{option.label}</span>
            </span>
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  );
}
