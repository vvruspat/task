"use client";
import { Button, Dialog, Select, Text, TextField } from "@radix-ui/themes";
import type { SavedView } from "@task/api-client";
import { LockKeyhole, Users } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { FormDialog } from "../../organisms/FormDialog/FormDialog.js";
import { duplicateSavedViewDraft, type SavedViewDraft as ViewDraft } from "../../views/index.js";
import { defaultSettings } from "./config.js";
export function CreateViewDialog({
  open,
  setOpen,
  saving,
  onCreate,
}: Readonly<{
  open: boolean;
  setOpen: (open: boolean) => void;
  saving: boolean;
  onCreate: (draft: ViewDraft) => Promise<boolean>;
}>): ReactNode {
  const { t } = useI18n();
  const [name, setName] = useState(() => t("views.newName"));
  const [layout, setLayout] = useState<SavedView["layout"]>("board");
  const [visibility, setVisibility] = useState<SavedView["visibility"]>("private");
  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      maxWidth="480px"
      title={t("views.create")}
      description={t("views.createHint")}
    >
      <div className="create-view-form">
        <div className="create-view-field">
          <Text size="2">{t("common.name")}</Text>
          <TextField.Root
            aria-label={t("views.name")}
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="create-view-field">
          <Text size="2">{t("views.visibility")}</Text>
          <Select.Root
            value={visibility}
            onValueChange={(value) => {
              if (value === "private" || value === "workspace") setVisibility(value);
            }}
          >
            <Select.Trigger aria-label={t("views.visibility")} />
            <Select.Content>
              <Select.Item value="private">
                <LockKeyhole size={14} /> {t("views.visibility.private")}
              </Select.Item>
              <Select.Item value="workspace">
                <Users size={14} /> {t("views.visibility.workspace")}
              </Select.Item>
            </Select.Content>
          </Select.Root>
        </div>
        <div className="create-view-field">
          <Text size="2">{t("views.type")}</Text>
          <Select.Root
            value={layout}
            onValueChange={(value) => {
              if (value === "list" || value === "board" || value === "matrix") {
                setLayout(value);
              }
            }}
          >
            <Select.Trigger aria-label={t("views.displayType")} />
            <Select.Content>
              <Select.Item value="list">{t("views.list")}</Select.Item>
              <Select.Item value="board">{t("views.board")}</Select.Item>
              <Select.Item value="matrix">{t("views.matrix")}</Select.Item>
            </Select.Content>
          </Select.Root>
        </div>
      </div>
      <div className="dialog-actions">
        <Dialog.Close>
          <Button color="gray" variant="soft">
            {t("common.cancel")}
          </Button>
        </Dialog.Close>
        <Button
          disabled={saving || name.trim().length === 0}
          onClick={() => {
            const input: ViewDraft = {
              name: name.trim(),
              description: null,
              projectId: null,
              visibility,
              layout,
              settings: {
                ...defaultSettings,
                subGrouping: layout === "board" ? "parent_task" : "none",
              },
            };
            void onCreate(input).then((created) => {
              if (created) setOpen(false);
            });
          }}
        >
          {t("common.create")}
        </Button>
      </div>
    </FormDialog>
  );
}

export function SaveViewAsDialog({
  open,
  setOpen,
  saving,
  source,
  onCreate,
}: Readonly<{
  open: boolean;
  setOpen: (open: boolean) => void;
  saving: boolean;
  source: ViewDraft;
  onCreate: (draft: ViewDraft) => Promise<boolean>;
}>): ReactNode {
  const { t } = useI18n();
  const [name, setName] = useState(() => t("views.copyName", { name: source.name }));
  const [visibility, setVisibility] = useState<SavedView["visibility"]>("private");

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      maxWidth="480px"
      title={t("views.saveAs")}
      description={t("views.saveAsHint")}
    >
      <div className="create-view-form">
        <div className="create-view-field">
          <Text size="2">{t("common.name")}</Text>
          <TextField.Root
            aria-label={t("views.name")}
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="create-view-field">
          <Text size="2">{t("views.visibility")}</Text>
          <Select.Root
            value={visibility}
            onValueChange={(value) => {
              if (value === "private" || value === "workspace") setVisibility(value);
            }}
          >
            <Select.Trigger aria-label={t("views.visibility")} />
            <Select.Content>
              <Select.Item value="private">
                <LockKeyhole size={14} /> {t("views.visibility.private")}
              </Select.Item>
              <Select.Item value="workspace">
                <Users size={14} /> {t("views.visibility.workspace")}
              </Select.Item>
            </Select.Content>
          </Select.Root>
        </div>
      </div>
      <div className="dialog-actions">
        <Dialog.Close>
          <Button color="gray" variant="soft">
            {t("common.cancel")}
          </Button>
        </Dialog.Close>
        <Button
          disabled={saving || name.trim().length === 0}
          onClick={() => {
            const input = duplicateSavedViewDraft(source, name.trim(), visibility);
            void onCreate(input).then((created) => {
              if (created) setOpen(false);
            });
          }}
        >
          {saving ? t("common.saving") : t("views.saveAs")}
        </Button>
      </div>
    </FormDialog>
  );
}
