"use client";

import {
  Badge,
  Box,
  Button,
  Callout,
  Card,
  Flex,
  Grid,
  Heading,
  Select,
  Text,
  TextField,
} from "@radix-ui/themes";
import {
  buildTaskSkillApplyInput,
  type PreviewTaskSkillApplyInput,
  type ProjectSummary,
  type TaskSkillApplyPreview,
  type TaskSkillDetail,
  type WorkspaceMember,
} from "@task/api-client";
import { ListChecks } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { FormField } from "../../molecules/FormField/FormField.js";

export function ApplyForm({
  busy,
  detail,
  initialProjectId,
  members,
  onApply,
  onPreview,
  preview,
  projects,
}: Readonly<{
  busy: boolean;
  detail: TaskSkillDetail;
  initialProjectId: string | null;
  members: WorkspaceMember[];
  onApply: (input: PreviewTaskSkillApplyInput) => Promise<void>;
  onPreview: (input: PreviewTaskSkillApplyInput) => Promise<void>;
  preview: TaskSkillApplyPreview | null;
  projects: ProjectSummary[];
}>): ReactNode {
  const { t } = useI18n();
  const defaultProjectId =
    projects.some((project) => project.id === initialProjectId) && initialProjectId !== null
      ? initialProjectId
      : (projects.at(0)?.id ?? "");
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [rootTaskTitle, setRootTaskTitle] = useState("");
  const [addedSubtasks, setAddedSubtasks] = useState("");
  const [removedSubtasks, setRemovedSubtasks] = useState("");
  const memberNames = new Map(members.map((member) => [member.userId, member.displayName]));
  const input = buildTaskSkillApplyInput({
    addedSubtasks,
    projectId,
    removedSubtasks,
    rootTaskTitle,
  });
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onPreview(input);
      }}
    >
      <Flex direction="column" gap="3">
        <Box>
          <Heading size="3">{t("templates.apply")}</Heading>
          <Text color="gray" size="2">
            {t("templates.applyHint")}
          </Text>
        </Box>
        {projects.length === 0 ? (
          <Callout.Root color="amber">
            <Callout.Text>{t("templates.createProjectFirst")}</Callout.Text>
          </Callout.Root>
        ) : (
          <>
            <FormField label={t("common.project")}>
              <Select.Root value={projectId} onValueChange={setProjectId}>
                <Select.Trigger />
                <Select.Content>
                  {projects.map((project) => (
                    <Select.Item key={project.id} value={project.id}>
                      {project.title}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
            </FormField>
            <FormField label={t("templates.rootTaskTitle")}>
              <TextField.Root
                value={rootTaskTitle}
                onChange={(event) => setRootTaskTitle(event.target.value)}
                placeholder={detail.name}
              />
            </FormField>
            <Grid columns={{ initial: "1", sm: "1fr 1fr" }} gap="3">
              <FormField label={t("templates.includeSubtasks")}>
                <TextField.Root
                  value={addedSubtasks}
                  onChange={(event) => setAddedSubtasks(event.target.value)}
                  placeholder={t("templates.commaSeparated")}
                />
              </FormField>
              <FormField label={t("templates.excludeSubtasks")}>
                <TextField.Root
                  value={removedSubtasks}
                  onChange={(event) => setRemovedSubtasks(event.target.value)}
                  placeholder={t("templates.commaSeparated")}
                />
              </FormField>
            </Grid>
            <Flex justify="end">
              <Button
                type="submit"
                variant="soft"
                disabled={busy || projectId.length === 0 || rootTaskTitle.trim().length === 0}
              >
                {t("templates.preview")}
              </Button>
            </Flex>
          </>
        )}
        {preview !== null && preview.taskSkillId === detail.id && (
          <Card variant="surface">
            <Flex direction="column" gap="3">
              <Flex align="center" gap="2">
                <ListChecks size={17} />
                <Text weight="bold">{preview.rootTaskTitle}</Text>
                <Badge color="gray">v{preview.taskSkillVersion}</Badge>
              </Flex>
              <Flex direction="column" gap="2" pl="4">
                {preview.subtasks.map((subtask) => (
                  <Flex key={`${subtask.source}-${subtask.title}`} align="center" gap="2">
                    <Text color="gray">↳</Text>
                    <Text size="2">{subtask.title}</Text>
                    {subtask.source === "added" && (
                      <Badge color="green">{t("templates.added")}</Badge>
                    )}
                    {typeof subtask.assigneeUserId === "string" && (
                      <Badge color="blue">
                        {memberNames.get(subtask.assigneeUserId) ?? t("task.assignee")}
                      </Badge>
                    )}
                    {subtask.labels.map((label) => (
                      <Badge key={label} color="gray">
                        {label}
                      </Badge>
                    ))}
                  </Flex>
                ))}
              </Flex>
              <Flex justify="end">
                <Button type="button" disabled={busy} onClick={() => void onApply(input)}>
                  {t("templates.createdCount", { count: preview.subtasks.length + 1 })}
                </Button>
              </Flex>
            </Flex>
          </Card>
        )}
      </Flex>
    </form>
  );
}
