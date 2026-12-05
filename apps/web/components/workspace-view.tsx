"use client";

import {
  Box,
  Button,
  Card,
  Flex,
  KanbanColumn,
  MarkdownDescriptionEditor,
  MessagePanel,
  PageHeading,
  PanelTitle,
  ProjectCard,
  Section,
  Text,
} from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import type { MessageKey } from "@task/ui/messages";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { localizeWorkspaceError } from "../lib/i18n/errors";
import { updateWorkspaceData, useWorkspaceData } from "../lib/use-workspace-data";
import {
  canManageWorkspaceSettings,
  isApiFailure,
  type ProjectData,
  type WorkspaceBootstrap,
} from "../lib/workspace-contracts";
import { useWorkspaceOverlayStore } from "../lib/workspace-overlay-store";
import { projectTaskViewHref, workspaceProjectHref } from "../lib/workspace-url";
import { GoogleDriveFolderAssignmentControl } from "./google-drive-folder-assignment";
import { ProjectDangerZone } from "./project-danger-zone";
import { ProjectStatusesManager } from "./project-statuses-manager";
import { WorkspaceDangerZone } from "./workspace-danger-zone";
import { WorkspaceIntegrations } from "./workspace-integrations";
import { WorkspaceInvitations } from "./workspace-invitations";
import { WorkspaceMembersManager } from "./workspace-members-manager";
import { WorkspaceNameEditor } from "./workspace-name-editor";
import { WorkspaceOnboarding } from "./workspace-onboarding";
import { YandexDiskFolderAssignmentControl } from "./yandex-disk-folder-assignment";

export type ViewKind = "integrations" | "kanban" | "members" | "project" | "projects" | "settings";
const copy: Record<ViewKind, { title: MessageKey; subtitle: MessageKey }> = {
  integrations: {
    title: "integrations.title",
    subtitle: "integrations.subtitle",
  },
  projects: { title: "workspace.projectsTitle", subtitle: "workspace.projectsSubtitle" },
  project: { title: "workspace.projectTitle", subtitle: "workspace.projectSubtitle" },
  kanban: { title: "workspace.kanbanTitle", subtitle: "workspace.kanbanSubtitle" },
  members: { title: "workspace.members", subtitle: "workspace.membersSubtitle" },
  settings: { title: "settings.general", subtitle: "settings.generalSubtitle" },
};

export function WorkspaceView({
  kind,
  projectId,
  projectSlug,
}: Readonly<{ kind: ViewKind; projectId?: string; projectSlug?: string }>): ReactNode {
  const { t } = useI18n();
  const { data, error, loading, refresh, requiresWorkspace } = useWorkspaceData();
  const searchParams = useSearchParams();
  const setCreateOpen = useWorkspaceOverlayStore((state) => state.setCreateOpen);
  if (loading) return <MessagePanel text={t("workspace.loading")} />;
  if (requiresWorkspace) return <WorkspaceOnboarding refresh={refresh} />;
  if (error !== null || data === null)
    return (
      <MessagePanel
        title={t("workspace.backendUnavailable")}
        text={localizeWorkspaceError(error, t, "workspace.loadError")}
        action={{ label: t("common.retry"), onClick: () => void refresh() }}
        hint="TASK_API_BASE_URL=http://localhost:3000"
      />
    );
  const selectedProjectId =
    projectId ??
    data.projects.find((project) => project.slug === projectSlug)?.id ??
    data.projects.find((project) => {
      const queryProject = searchParams.get("project");
      return project.id === queryProject || project.slug === queryProject;
    })?.id ??
    undefined;
  const title =
    kind === "project" && selectedProjectId !== undefined
      ? (data.projects.find((project) => project.id === selectedProjectId)?.title ??
        t(copy[kind].title))
      : t(copy[kind].title);
  return (
    <>
      <PageHeading
        title={title}
        description={t(copy[kind].subtitle)}
        action={
          kind === "projects" ? (
            <Button size="1" onClick={() => setCreateOpen(true)}>
              <Plus size={14} />
              {t("common.create")}
            </Button>
          ) : undefined
        }
      />
      {renderView(kind, data, selectedProjectId, refresh)}
    </>
  );
}

function renderView(
  kind: ViewKind,
  data: WorkspaceBootstrap,
  projectId: string | undefined,
  refresh: () => Promise<void>,
): ReactNode {
  const project = findProjectData(data, projectId);
  if (kind === "projects") return <Projects data={data} />;
  if (kind === "project") return <ProjectDetail data={data} project={project} refresh={refresh} />;
  if (kind === "kanban") return <Kanban data={data} project={project} />;
  if (kind === "settings") {
    return canManageWorkspaceSettings(data.currentMember.role) ? (
      <GeneralSettings data={data} />
    ) : (
      <WorkspaceSettingsRestricted />
    );
  }
  if (kind === "members") {
    return canManageWorkspaceSettings(data.currentMember.role) ? (
      <MembersSettings data={data} />
    ) : (
      <WorkspaceSettingsRestricted />
    );
  }
  if (kind === "integrations") {
    return canManageWorkspaceSettings(data.currentMember.role) ? (
      <WorkspaceIntegrations workspaceId={data.workspace.id} workspaceSlug={data.workspace.slug} />
    ) : (
      <WorkspaceSettingsRestricted />
    );
  }
  const exhaustiveKind: never = kind;
  return exhaustiveKind;
}
function WorkspaceSettingsRestricted(): ReactNode {
  const { t } = useI18n();
  return <MessagePanel text={t("workspace.settingsRestricted")} />;
}
function findProjectData(data: WorkspaceBootstrap, projectId?: string): ProjectData | undefined {
  return projectId === undefined
    ? undefined
    : data.projectData.find((item) => item.projectId === projectId);
}
function Projects({ data }: Readonly<{ data: WorkspaceBootstrap }>): ReactNode {
  const { locale, t } = useI18n();
  return (
    <>
      <Box className="project-grid">
        {data.projects
          .filter((project) => !project.leftByCurrentUser)
          .map((project) => (
            <ProjectCard
              key={project.id}
              link={(content) => (
                <Link
                  className="project-card"
                  href={projectTaskViewHref(data.workspace.slug, project, data.views)}
                >
                  {content}
                </Link>
              )}
              settingsLink={
                <Link
                  href={workspaceProjectHref(data.workspace.slug, project.slug)}
                  aria-label={t("project.settingsFor", { name: project.title })}
                >
                  {t("project.settings")}
                </Link>
              }
              title={project.title}
              status={project.status ?? t("common.active")}
              description={project.description ?? null}
              emptyDescription={t("common.noDescription")}
              updated={t("common.updated", { date: formatDate(project.updatedAt, locale) })}
            />
          ))}
      </Box>
      {(data.leftProjects?.length ?? 0) > 0 && (
        <details>
          <summary>{t("project.leftProjects")}</summary>
          <Flex direction="column" gap="2" p="2">
            {data.leftProjects?.map((project) => (
              <Link key={project.id} href={workspaceProjectHref(data.workspace.slug, project.slug)}>
                {project.title}
              </Link>
            ))}
          </Flex>
        </details>
      )}
    </>
  );
}
function ProjectDetail({
  data,
  project,
  refresh,
}: Readonly<{
  data: WorkspaceBootstrap;
  project: ProjectData | undefined;
  refresh: () => Promise<void>;
}>): ReactNode {
  const { t } = useI18n();
  if (project === undefined) return <MessagePanel text={t("workspace.noProjects")} />;
  const projectSummary = data.projects.find((item) => item.id === project.projectId);
  return (
    <Flex direction="column" gap="4">
      {projectSummary !== undefined && (
        <ProjectDangerZone
          workspaceId={data.workspace.id}
          workspaceSlug={data.workspace.slug}
          projectId={project.projectId}
          projectTitle={projectSummary.title}
          canDelete={projectSummary.createdByUserId === data.currentMember.userId}
          hasLeft={projectSummary.leftByCurrentUser === true}
          refresh={refresh}
        />
      )}
      {projectSummary !== undefined && (
        <Card className="panel project-description-panel">
          <PanelTitle title={t("common.description")} />
          <MarkdownDescriptionEditor
            saveError={t("common.descriptionSaveError")}
            ariaLabel={t("project.editDescription")}
            emptyText={t("project.noDescription")}
            value={projectSummary.description ?? null}
            onSave={(description) =>
              saveMarkdownDescription(
                `/api/workspace/projects/${project.projectId}`,
                data.workspace.id,
                description,
                t("common.descriptionSaveError"),
                () =>
                  updateWorkspaceData((current) => ({
                    ...current,
                    projects: current.projects.map((item) =>
                      item.id === project.projectId ? { ...item, description } : item,
                    ),
                  })),
              )
            }
          />
        </Card>
      )}
      {projectSummary !== undefined && canManageWorkspaceSettings(data.currentMember.role) && (
        <Card className="panel">
          <PanelTitle title={t("integrations.projectFolder")} />
          <GoogleDriveFolderAssignmentControl
            targetId={project.projectId}
            targetType="project"
            workspaceId={data.workspace.id}
          />
          <YandexDiskFolderAssignmentControl
            targetId={project.projectId}
            targetType="project"
            workspaceId={data.workspace.id}
          />
        </Card>
      )}
      <ProjectStatusesManager
        workspaceId={data.workspace.id}
        projectId={project.projectId}
        statuses={data.statuses.filter((status) => status.projectId === project.projectId)}
      />
    </Flex>
  );
}
function Kanban({
  data,
  project,
}: Readonly<{ data: WorkspaceBootstrap; project: ProjectData | undefined }>): ReactNode {
  const { t } = useI18n();
  if (project === undefined) return <MessagePanel text={t("workspace.selectProjectKanban")} />;
  return (
    <Box className="board">
      {data.statuses
        .filter((status) => status.projectId === project.projectId)
        .map((status) => {
          const tasks = project.tasks.filter((task) => task.statusId === status.id);
          return (
            <KanbanColumn
              emptyDescription={t("common.noDescription")}
              key={status.id}
              title={status.name}
              color={status.color}
              tasks={tasks}
            />
          );
        })}
    </Box>
  );
}
function GeneralSettings({ data }: Readonly<{ data: WorkspaceBootstrap }>): ReactNode {
  const { t } = useI18n();
  return (
    <Section size="1" p="0" className="settings">
      <Card className="panel">
        <PanelTitle title={t("common.workspace")} />
        <WorkspaceNameEditor name={data.workspace.name} workspaceId={data.workspace.id} />
        <Box className="settings-description-field">
          <Text color="gray" size="2">
            {t("common.description")}
          </Text>
          <MarkdownDescriptionEditor
            saveError={t("common.descriptionSaveError")}
            ariaLabel={t("workspace.editDescription")}
            emptyText={t("workspace.noDescription")}
            value={data.workspace.description}
            onSave={(description) =>
              saveMarkdownDescription(
                "/api/workspace",
                data.workspace.id,
                description,
                t("common.descriptionSaveError"),
                () =>
                  updateWorkspaceData((current) => ({
                    ...current,
                    workspace: { ...current.workspace, description },
                  })),
              )
            }
          />
        </Box>
      </Card>
      <WorkspaceDangerZone
        fallbackWorkspaceSlug={
          data.availableWorkspaces.find((workspace) => workspace.id !== data.workspace.id)?.slug ??
          null
        }
        workspaceId={data.workspace.id}
        workspaceName={data.workspace.name}
      />
    </Section>
  );
}
function MembersSettings({ data }: Readonly<{ data: WorkspaceBootstrap }>): ReactNode {
  const { t } = useI18n();
  return (
    <Section size="1" p="0" className="settings">
      <Card className="panel">
        <PanelTitle title={t("workspace.members")} />
        <WorkspaceMembersManager
          currentMember={data.currentMember}
          members={data.workspace.members}
          workspaceId={data.workspace.id}
        />
      </Card>
      <Card className="panel">
        <PanelTitle title={t("invitations.title")} />
        <WorkspaceInvitations workspaceId={data.workspace.id} />
      </Card>
    </Section>
  );
}
function formatDate(value: string | null | undefined, locale: "en" | "ru"): string {
  return value === null || value === undefined
    ? "—"
    : new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short" }).format(new Date(value));
}
async function saveMarkdownDescription(
  url: string,
  workspaceId: string,
  description: string | null,
  fallback: string,
  onSaved: () => void,
): Promise<void> {
  const response = await fetch(url, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ description, workspaceId }),
  });
  const body: unknown = await response.json().catch((): null => null);
  if (!response.ok) {
    throw new Error(isApiFailure(body) ? body.error : fallback);
  }
  onSaved();
}
