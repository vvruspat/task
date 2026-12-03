"use client";
import {
  Badge,
  Box,
  Button,
  Callout,
  Card,
  DropdownMenu,
  Flex,
  Grid,
  Heading,
  IconButton,
  ScrollArea,
  Separator,
  Text,
  TextField,
} from "@radix-ui/themes";
import type {
  ProjectSummary,
  TaskSkillApplyPreview,
  TaskSkillDetail,
  TaskSkillSummary,
  WorkspaceMember,
} from "@task/api-client";
import { extractTaskSkillSubtasks, getLatestTaskSkillVersion } from "@task/api-client";
import { CheckCircle2, Copy, MoreHorizontal, Plus, Search, Trash2, Workflow } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { ApplyForm } from "../../organisms/ApplyForm/ApplyForm.js";
import { CloneTemplateDialog } from "../../organisms/CloneTemplateDialog/CloneTemplateDialog.js";
import { ConfirmationDialog } from "../../organisms/ConfirmationDialog/ConfirmationDialog.js";
import { CreateTemplateDialog } from "../../organisms/CreateTemplateDialog/CreateTemplateDialog.js";
import { DefinitionForm } from "../../organisms/DefinitionForm/DefinitionForm.js";
import { EmptyState } from "../../organisms/EmptyState/EmptyState.js";
import { MetadataForm } from "../../organisms/MetadataForm/MetadataForm.js";

type Feedback = { color: "green" | "red"; message: string } | null;
export function TemplateLibrary({
  feedback,
  query,
  setQuery,
  filteredSkills,
  selectedSkillId,
  onSelect,
  setCreateOpen,
  skillCount,
  detail,
  setCloneOpen,
  setArchiveOpen,
  busy,
  members,
  preview,
  projects,
  selectedProjectId,
  createOpen,
  cloneOpen,
  archiveOpen,
  saveMetadata,
  saveDefinition,
  previewTemplate,
  applyTemplate,
  createTemplate,
  cloneTemplate,
  archiveTemplate,
}: Readonly<{
  feedback: Feedback;
  query: string;
  setQuery: (value: string) => void;
  filteredSkills: TaskSkillSummary[];
  selectedSkillId: string | null;
  onSelect: (value: string) => void;
  setCreateOpen: (value: boolean) => void;
  skillCount: number;
  detail: TaskSkillDetail | null;
  setCloneOpen: (value: boolean) => void;
  setArchiveOpen: (value: boolean) => void;
  busy: boolean;
  members: WorkspaceMember[];
  preview: TaskSkillApplyPreview | null;
  projects: ProjectSummary[];
  selectedProjectId: string | null;
  createOpen: boolean;
  cloneOpen: boolean;
  archiveOpen: boolean;
  saveMetadata: ComponentProps<typeof MetadataForm>["onSave"];
  saveDefinition: ComponentProps<typeof DefinitionForm>["onSave"];
  previewTemplate: ComponentProps<typeof ApplyForm>["onPreview"];
  applyTemplate: ComponentProps<typeof ApplyForm>["onApply"];
  createTemplate: ComponentProps<typeof CreateTemplateDialog>["onCreate"];
  cloneTemplate: ComponentProps<typeof CloneTemplateDialog>["onClone"];
  archiveTemplate: () => Promise<void>;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <Flex direction="column" gap="4">
      <Flex justify="between" align="center" gap="3" wrap="wrap">
        <Box>
          <Heading size="6">{t("templates.title")}</Heading>
          <Text color="gray" size="2">
            {t("templates.subtitle")}
          </Text>
        </Box>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus size={15} /> {t("templates.new")}
        </Button>
      </Flex>

      {feedback !== null && (
        <Callout.Root color={feedback.color}>
          <Callout.Icon>
            <CheckCircle2 size={16} />
          </Callout.Icon>
          <Callout.Text>{feedback.message}</Callout.Text>
        </Callout.Root>
      )}

      <Grid columns={{ initial: "1", md: "320px minmax(0, 1fr)" }} gap="4" align="start">
        <Card>
          <Flex direction="column" gap="3">
            <TextField.Root
              aria-label={t("templates.search")}
              placeholder={t("templates.searchPlaceholder")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            >
              <TextField.Slot>
                <Search size={15} />
              </TextField.Slot>
            </TextField.Root>
            <ScrollArea type="auto" scrollbars="vertical" style={{ maxHeight: 560 }}>
              <Flex direction="column" gap="1" pr="2">
                {filteredSkills.map((skill) => (
                  <Button
                    key={skill.id}
                    variant={skill.id === selectedSkillId ? "soft" : "ghost"}
                    color={skill.id === selectedSkillId ? "orange" : "gray"}
                    onClick={() => onSelect(skill.id)}
                    style={{
                      height: "auto",
                      justifyContent: "flex-start",
                      paddingBlock: 10,
                    }}
                  >
                    <Flex gap="3" align="start">
                      <Workflow size={17} />
                      <Flex direction="column" align="start" gap="1">
                        <Text weight="medium">{skill.name}</Text>
                        <Text size="1" color="gray">
                          {skill.description ?? t("common.noDescription")}
                        </Text>
                      </Flex>
                    </Flex>
                  </Button>
                ))}
                {filteredSkills.length === 0 && (
                  <Flex direction="column" align="center" gap="2" py="6">
                    <Workflow size={24} />
                    <Text color="gray" align="center" size="2">
                      {skillCount === 0 ? t("templates.empty") : t("templates.noResults")}
                    </Text>
                    {skillCount === 0 && (
                      <Button size="1" variant="soft" onClick={() => setCreateOpen(true)}>
                        {t("templates.createFirst")}
                      </Button>
                    )}
                  </Flex>
                )}
              </Flex>
            </ScrollArea>
          </Flex>
        </Card>

        {selectedSkillId === null ? (
          <EmptyDetail onCreate={() => setCreateOpen(true)} />
        ) : detail === null ? (
          <Card>
            <Text color="gray">{t("templates.loadingOne")}</Text>
          </Card>
        ) : (
          <Card>
            <Flex direction="column" gap="5">
              <Flex justify="between" align="start" gap="3">
                <Flex gap="3" align="start">
                  <Box>
                    <Workflow size={22} />
                  </Box>
                  <Box>
                    <Flex align="center" gap="2" wrap="wrap">
                      <Heading size="5">{detail.name}</Heading>
                      <Badge color="gray">v{getLatestTaskSkillVersion(detail)?.version ?? 1}</Badge>
                    </Flex>
                    <Text color="gray" size="2">
                      {t("templates.subtaskCount", {
                        count: extractTaskSkillSubtasks(detail).length,
                      })}
                    </Text>
                  </Box>
                </Flex>
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger>
                    <IconButton variant="ghost" color="gray" aria-label={t("templates.actions")}>
                      <MoreHorizontal size={17} />
                    </IconButton>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Content align="end">
                    <DropdownMenu.Item onSelect={() => setCloneOpen(true)}>
                      <Copy size={14} /> {t("templates.clone")}
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item color="red" onSelect={() => setArchiveOpen(true)}>
                      <Trash2 size={14} /> {t("common.archive")}
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
              </Flex>

              <MetadataForm
                key={`metadata-${detail.id}-${detail.updatedAt}`}
                busy={busy}
                detail={detail}
                onSave={saveMetadata}
              />
              <Separator size="4" />
              <DefinitionForm
                key={`definition-${detail.id}-${detail.versions.length}`}
                busy={busy}
                detail={detail}
                members={members}
                onSave={saveDefinition}
              />
              <Separator size="4" />
              <ApplyForm
                busy={busy}
                detail={detail}
                initialProjectId={selectedProjectId}
                members={members}
                preview={preview}
                projects={projects}
                onPreview={previewTemplate}
                onApply={applyTemplate}
              />
            </Flex>
          </Card>
        )}
      </Grid>

      <CreateTemplateDialog
        busy={busy}
        members={members}
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={createTemplate}
      />
      {detail !== null && (
        <>
          <CloneTemplateDialog
            busy={busy}
            detail={detail}
            open={cloneOpen}
            onOpenChange={setCloneOpen}
            onClone={cloneTemplate}
          />
          <ArchiveTemplateDialog
            busy={busy}
            name={detail.name}
            open={archiveOpen}
            onOpenChange={setArchiveOpen}
            onArchive={archiveTemplate}
          />
        </>
      )}
    </Flex>
  );
}
function EmptyDetail({ onCreate }: Readonly<{ onCreate: () => void }>): ReactNode {
  const { t } = useI18n();
  return (
    <EmptyState
      icon={<Workflow size={32} />}
      title={t("templates.emptyTitle")}
      description={t("templates.emptyText")}
      actionLabel={t("templates.new")}
      onAction={onCreate}
    />
  );
}

function ArchiveTemplateDialog({
  busy,
  name,
  onArchive,
  onOpenChange,
  open,
}: Readonly<{
  busy: boolean;
  name: string;
  onArchive: () => Promise<void>;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}>): ReactNode {
  const { t } = useI18n();
  return (
    <ConfirmationDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("templates.archiveConfirm", { name })}
      description={t("templates.archiveHint")}
      cancelLabel={t("common.cancel")}
      actionLabel={t("common.archive")}
      onConfirm={onArchive}
      busy={busy}
    />
  );
}
