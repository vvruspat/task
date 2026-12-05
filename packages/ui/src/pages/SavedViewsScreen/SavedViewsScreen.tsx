"use client";
import { Badge, Button, DropdownMenu, IconButton, Text } from "@radix-ui/themes";
import type { SavedView, WorkspaceBootstrap } from "@task/api-client";
import { Check, CopyPlus, MoreHorizontal, Star, Trash2, Users } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import type {
  MatrixChoices,
  SubtaskMatrix,
  SavedViewDraft as ViewDraft,
} from "../../views/index.js";
import { ViewIdentityEditor, ViewsEmpty, ViewToolbar } from "./controls.js";
import { ViewDialog } from "./dialogs.js";
import { MatrixView, ViewContent } from "./display.js";
import { IssueLinkContext } from "./issue-link.js";
import type { MoveBoardTask, TaskWithProject, UpdateCardTask } from "./types.js";
export function SavedViewsScreen({
  data,
  selected,
  draft,
  canManageSelected,
  setDraft,
  hasChanges,
  saving,
  saveView,
  saveAsOpen,
  setSaveAsOpen,
  setDefaultView,
  deleteView,
  mutationError,
  groupChoices,
  matrix,
  visibleTasks,
  movingTaskId,
  moveBoardTask,
  updateCardTask,
  previewTaskId = null,
  setPreviewTaskId,
  createOpen,
  setCreateOpen,
  createView,
  drawer,
  renderIssueLink,
}: Readonly<{
  data: WorkspaceBootstrap;
  selected: SavedView | undefined;
  draft: ViewDraft | null;
  canManageSelected: boolean;
  setDraft: (draft: ViewDraft) => void;
  hasChanges: boolean;
  saving: boolean;
  saveView: () => void;
  saveAsOpen: boolean;
  setSaveAsOpen: (open: boolean) => void;
  setDefaultView: () => void;
  deleteView: () => void;
  mutationError: string | null;
  groupChoices: MatrixChoices;
  matrix: SubtaskMatrix<TaskWithProject> | null;
  visibleTasks: TaskWithProject[];
  movingTaskId: string | null;
  moveBoardTask: MoveBoardTask;
  updateCardTask: UpdateCardTask;
  previewTaskId?: string | null;
  setPreviewTaskId: (id: string) => void;
  createOpen: boolean;
  setCreateOpen: (open: boolean) => void;
  createView: (input: ViewDraft) => Promise<boolean>;
  drawer: ReactNode;
  renderIssueLink: (task: TaskWithProject) => ReactNode;
}>): ReactNode {
  const { t } = useI18n();
  return (
    <IssueLinkContext.Provider value={renderIssueLink}>
      <div className="views-page">
        {data.views.length === 0 || selected === undefined || draft === null ? (
          <ViewsEmpty onCreate={() => setCreateOpen(true)} />
        ) : (
          <section className="view-editor">
            <div className="view-editor-head">
              <ViewIdentityEditor
                key={selected.id}
                draft={draft}
                editable={canManageSelected}
                setDraft={setDraft}
              />
              <div className="view-actions">
                {!canManageSelected && selected.visibility === "workspace" && (
                  <Badge color="gray" variant="soft">
                    <Users size={13} /> {t("views.readOnlyShared")}
                  </Badge>
                )}
                {hasChanges && (
                  <Button
                    disabled={saving || draft.name.trim().length === 0}
                    onClick={() => void saveView()}
                  >
                    {saving ? t("common.saving") : t("common.save")}
                  </Button>
                )}
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger>
                    <IconButton variant="ghost" color="gray" aria-label={t("views.actions")}>
                      <MoreHorizontal size={17} />
                    </IconButton>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Content align="end">
                    <DropdownMenu.Item onSelect={() => setSaveAsOpen(true)}>
                      <CopyPlus size={14} /> {t("views.saveAs")}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      disabled={saving || selected.isDefault}
                      onSelect={setDefaultView}
                    >
                      {selected.isDefault ? <Check size={14} /> : <Star size={14} />}
                      {t(selected.isDefault ? "views.default" : "views.setDefault")}
                    </DropdownMenu.Item>
                    {canManageSelected && (
                      <>
                        <DropdownMenu.Separator />
                        <DropdownMenu.Item color="red" onSelect={() => void deleteView()}>
                          <Trash2 size={14} /> {t("views.delete")}
                        </DropdownMenu.Item>
                      </>
                    )}
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
              </div>
            </div>
            {mutationError !== null && (
              <Text color="red" size="2">
                {mutationError}
              </Text>
            )}
            <ViewToolbar
              groupChoices={groupChoices}
              data={data}
              draft={draft}
              canManageView={canManageSelected}
              setDraft={setDraft}
            />
            {matrix !== null ? (
              <MatrixView
                previewTaskId={previewTaskId}
                data={data}
                draft={draft}
                matrix={matrix}
                onOpenTask={(task) => setPreviewTaskId(task.id)}
                onUpdateTask={updateCardTask}
              />
            ) : (
              <ViewContent
                data={data}
                draft={draft}
                tasks={visibleTasks}
                movingTaskId={movingTaskId}
                onMoveTask={moveBoardTask}
                onOpenTask={(task) => setPreviewTaskId(task.id)}
                onUpdateTask={updateCardTask}
              />
            )}
          </section>
        )}
        <ViewDialog
          open={createOpen}
          setOpen={setCreateOpen}
          saving={saving}
          onCreate={createView}
        />
        {saveAsOpen && draft !== null && (
          <ViewDialog
            key={selected?.id}
            open={saveAsOpen}
            setOpen={setSaveAsOpen}
            saving={saving}
            source={draft}
            onCreate={createView}
          />
        )}
        {drawer}
      </div>
    </IssueLinkContext.Provider>
  );
}
