import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { Any, type DataSource, IsNull } from "typeorm";
import { selectAvailableWorkspaceScopedSlug } from "../common/workspace-slug.js";
// biome-ignore lint/style/useImportType: Nest constructor injection needs the provider value at runtime.
import { ApiDataSourceProvider } from "../database/database.module.js";
import {
  ActivityEventEntity,
  AttachmentEntity,
  CommentEntity,
  IntegrationOutboxEventEntity,
  IntegrationResourceLinkEntity,
  IntegrationResourceReferenceEntity,
  ProjectEntity,
  SavedViewEntity,
  StatusEntity,
  TaskEntity,
  WorkspaceEntity,
  WorkspaceMemberEntity,
} from "../persistence/entities/index.js";
import type { WorkspaceMemberRole } from "../persistence/types/core-persistence.types.js";
import { defaultProjectStatuses } from "./default-project-statuses.js";
import { buildDefaultProjectView } from "./default-project-view.js";
import { selectAvailableProjectKey } from "./project-key.js";
import type {
  CreateProjectInput,
  ProjectDetail,
  ProjectSummary,
  UpdateProjectInput,
} from "./projects.contracts.js";
import type {
  ProjectArchiveResult,
  ProjectCreateResult,
  ProjectDeleteResult,
  ProjectReadStore,
  ProjectUpdateResult,
} from "./projects.store.js";

const projectWriteRoles: ReadonlySet<WorkspaceMemberRole> = new Set(["owner", "admin", "member"]);

@Injectable()
export class TypeOrmProjectReadStore implements ProjectReadStore {
  private initialization: Promise<DataSource> | null = null;

  constructor(private readonly dataSourceProvider: ApiDataSourceProvider) {}

  async listActiveForWorkspace(
    workspaceId: string,
    userId: string,
  ): Promise<ProjectSummary[] | null> {
    const dataSource = await this.getInitializedDataSource();
    const canReadWorkspace = await this.hasWorkspaceMembership(dataSource, workspaceId, userId);

    if (!canReadWorkspace) {
      return null;
    }

    const projects = await dataSource.getRepository(ProjectEntity).find({
      where: { archivedAt: IsNull(), workspaceId },
      order: { position: "ASC", createdAt: "ASC" },
    });

    const departures = await dataSource.query<{ project_id: string }[]>(
      "SELECT project_id FROM project_departures WHERE workspace_id = $1 AND user_id = $2",
      [workspaceId, userId],
    );
    const left = new Set(departures.map((row) => row.project_id));
    return projects.map((project) => ({
      ...toProjectSummary(project),
      leftByCurrentUser: left.has(project.id),
    }));
  }

  async getForWorkspace(
    workspaceId: string,
    projectId: string,
    userId: string,
  ): Promise<ProjectDetail | null> {
    const dataSource = await this.getInitializedDataSource();
    const canReadWorkspace = await this.hasWorkspaceMembership(dataSource, workspaceId, userId);

    if (!canReadWorkspace) {
      return null;
    }

    const project = await dataSource.getRepository(ProjectEntity).findOneBy({
      archivedAt: IsNull(),
      id: projectId,
      workspaceId,
    });

    if (project === null) {
      return null;
    }

    const departure = await dataSource.query<{ project_id: string }[]>(
      "SELECT project_id FROM project_departures WHERE workspace_id = $1 AND user_id = $2 AND project_id = $3",
      [workspaceId, userId, projectId],
    );
    return { ...toProjectSummary(project), leftByCurrentUser: departure.length > 0 };
  }

  async setParticipation(
    workspaceId: string,
    projectId: string,
    userId: string,
    participating: boolean,
  ): Promise<ProjectDetail | "owner" | null> {
    const dataSource = await this.getInitializedDataSource();
    return dataSource.transaction(async (manager) => {
      const member = await manager.getRepository(WorkspaceMemberEntity).findOne({
        where: { workspaceId, userId },
        lock: { mode: "pessimistic_read" },
      });
      if (member === null) return null;
      const project = await manager.getRepository(ProjectEntity).findOne({
        where: { id: projectId, workspaceId, archivedAt: IsNull() },
        lock: { mode: "pessimistic_write" },
      });
      if (project === null) return null;
      if (!participating && project.createdByUserId === userId) return "owner";
      await manager.query(
        participating
          ? "DELETE FROM project_departures WHERE workspace_id = $1 AND user_id = $2 AND project_id = $3"
          : "INSERT INTO project_departures (workspace_id, user_id, project_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
        [workspaceId, userId, projectId],
      );
      return { ...toProjectSummary(project), leftByCurrentUser: !participating };
    });
  }

  async createForWorkspace(
    workspaceId: string,
    userId: string,
    input: CreateProjectInput,
  ): Promise<ProjectCreateResult> {
    const dataSource = await this.getInitializedDataSource();
    const membership = await this.getWorkspaceMembership(dataSource, workspaceId, userId);

    if (membership === null) {
      return { status: "workspace_not_found" };
    }

    if (!projectWriteRoles.has(membership.role)) {
      return { status: "forbidden" };
    }

    const savedProject = await dataSource.transaction(async (manager): Promise<ProjectEntity> => {
      const projectRepository = manager.getRepository(ProjectEntity);
      await manager.getRepository(WorkspaceEntity).findOne({
        where: { id: workspaceId },
        lock: { mode: "pessimistic_write" },
      });
      const existingProjects = await projectRepository.findBy({ workspaceId });
      const key = selectAvailableProjectKey(
        input.title,
        new Set(existingProjects.map((project) => project.key)),
      );
      const slug = selectAvailableWorkspaceScopedSlug(
        input.title,
        new Set(existingProjects.map((project) => project.slug)),
      );
      const project = projectRepository.create({
        workspaceId,
        key,
        slug,
        nextTaskNumber: 1,
        title: input.title,
        description: input.description ?? null,
        status: input.status ?? null,
        position: input.position ?? null,
        createdByUserId: userId,
      });
      const createdProject = await projectRepository.save(project);
      const savedViewRepository = manager.getRepository(SavedViewEntity);
      const existingViews = await savedViewRepository.findBy({ workspaceId });
      const defaultView = buildDefaultProjectView(createdProject.id, createdProject.title);
      await savedViewRepository.save(
        savedViewRepository.create({
          ...defaultView,
          workspaceId,
          userId,
          slug: selectAvailableWorkspaceScopedSlug(
            defaultView.name,
            new Set(existingViews.map((view) => view.slug)),
          ),
        }),
      );
      const statuses = defaultProjectStatuses.map((status) =>
        manager.getRepository(StatusEntity).create({
          ...status,
          projectId: createdProject.id,
          workspaceId,
        }),
      );
      await manager.getRepository(StatusEntity).save(statuses);
      const activityEvent = manager.getRepository(ActivityEventEntity).create({
        workspaceId,
        actorUserId: userId,
        eventType: "project.created",
        entityType: "project",
        entityId: createdProject.id,
        payload: {
          title: createdProject.title,
        },
      });

      await manager.getRepository(ActivityEventEntity).save(activityEvent);

      return createdProject;
    });

    return { project: toProjectSummary(savedProject), status: "created" };
  }

  async archiveForWorkspace(
    workspaceId: string,
    projectId: string,
    userId: string,
  ): Promise<ProjectArchiveResult> {
    const dataSource = await this.getInitializedDataSource();
    const membership = await this.getWorkspaceMembership(dataSource, workspaceId, userId);

    if (membership === null) {
      return { status: "project_not_found" };
    }

    if (!projectWriteRoles.has(membership.role)) {
      return { status: "forbidden" };
    }

    return dataSource.transaction(async (manager): Promise<ProjectArchiveResult> => {
      const project = await manager.getRepository(ProjectEntity).findOne({
        where: { workspaceId, id: projectId, archivedAt: IsNull() },
        lock: { mode: "pessimistic_write" },
      });
      if (project === null) return { status: "project_not_found" };
      if (project.createdByUserId !== userId) return { status: "forbidden" };
      project.archivedAt = new Date();

      const savedProject = await manager.getRepository(ProjectEntity).save(project);
      const activityEvent = manager.getRepository(ActivityEventEntity).create({
        workspaceId,
        actorUserId: userId,
        eventType: "project.archived",
        entityType: "project",
        entityId: savedProject.id,
        payload: {
          title: savedProject.title,
        },
      });

      await manager.getRepository(ActivityEventEntity).save(activityEvent);

      return { project: toProjectSummary(savedProject), status: "archived" };
    });
  }

  async deleteForWorkspace(
    workspaceId: string,
    projectId: string,
    userId: string,
  ): Promise<ProjectDeleteResult> {
    const dataSource = await this.getInitializedDataSource();
    return dataSource.transaction(async (manager): Promise<ProjectDeleteResult> => {
      const membership = await manager.getRepository(WorkspaceMemberEntity).findOne({
        where: { userId, workspaceId },
        lock: { mode: "pessimistic_read" },
      });
      if (membership === null) return { status: "project_not_found" };
      const project = await manager.getRepository(ProjectEntity).findOne({
        where: { id: projectId, workspaceId },
        lock: { mode: "pessimistic_write" },
      });
      if (project === null) return { status: "project_not_found" };
      if (project.createdByUserId !== userId) return { status: "forbidden" };
      const deletedProject = toProjectSummary(project);
      const tasks = await manager.getRepository(TaskEntity).find({
        select: { id: true },
        where: { projectId, workspaceId },
        lock: { mode: "pessimistic_write" },
      });
      const taskIds = tasks.map((task) => task.id);
      const comments = await manager.getRepository(CommentEntity).find({
        select: { id: true },
        where: { workspaceId, taskId: Any(taskIds) },
        lock: { mode: "pessimistic_write" },
      });
      const commentIds = comments.map((comment) => comment.id);
      const targets = [
        { targetType: "project", ids: [projectId] },
        { targetType: "task", ids: taskIds },
        { targetType: "comment", ids: commentIds },
      ] as const;
      const attachments = await manager.getRepository(AttachmentEntity).find({
        select: { id: true },
        where: targets.map(({ targetType, ids }) => ({
          workspaceId,
          targetType,
          targetId: Any([...ids]),
        })),
        lock: { mode: "pessimistic_write" },
      });
      const attachmentIds = attachments.map((attachment) => attachment.id);
      const allTargets = [...targets, { targetType: "attachment", ids: attachmentIds } as const];
      const linkRepository = manager.getRepository(IntegrationResourceLinkEntity);
      const referenceRepository = manager.getRepository(IntegrationResourceReferenceEntity);
      const linkTargets = allTargets.map(({ targetType, ids }) => ({
        targetType,
        targetId: Any([...ids]),
      }));
      const referenceTargets = [
        { sourceType: "task_description" as const, sourceId: Any(taskIds) },
        { sourceType: "comment" as const, sourceId: Any(commentIds) },
      ];
      const links = await linkRepository.find({
        select: { externalResourceId: true },
        where: linkTargets,
      });
      const references = await referenceRepository.find({
        select: { externalResourceId: true },
        where: referenceTargets,
      });
      await linkRepository.delete(linkTargets);
      await referenceRepository.delete(referenceTargets);
      const resources = [
        ...new Set(
          [...links, ...references].flatMap((item) =>
            item.externalResourceId === null ? [] : [item.externalResourceId],
          ),
        ),
      ];
      if (resources.length > 0) {
        await manager.query(
          `DELETE FROM integration_external_resources r WHERE r.id = ANY($1::uuid[])
           AND NOT EXISTS (SELECT 1 FROM integration_resource_links WHERE external_resource_id = r.id)
           AND NOT EXISTS (SELECT 1 FROM integration_resource_references WHERE external_resource_id = r.id)
           AND NOT EXISTS (SELECT 1 FROM integration_subscriptions WHERE external_resource_id = r.id)`,
          [resources],
        );
      }
      for (const { targetType, ids } of allTargets) {
        if (ids.length === 0) continue;
        await manager
          .getRepository(IntegrationOutboxEventEntity)
          .delete({ workspaceId, entityType: targetType, entityId: Any([...ids]) });
        await manager
          .getRepository(ActivityEventEntity)
          .delete({ workspaceId, entityType: targetType, entityId: Any([...ids]) });
      }
      await manager.query(
        `INSERT INTO pending_upload_deletions (storage_key)
         SELECT storage_key FROM attachments WHERE workspace_id = $1 AND target_type = 'task'
         AND target_id = ANY($2::uuid[]) AND kind = 'file'
         AND storage_key ~ ('^workspaces/' || workspace_id || '/tasks/' || target_id || '/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$')
         ON CONFLICT DO NOTHING`,
        [workspaceId, taskIds],
      );
      await manager.getRepository(AttachmentEntity).delete({ workspaceId, id: Any(attachmentIds) });

      const views = await manager.getRepository(SavedViewEntity).findBy({ workspaceId });
      const projectViews = views.filter(
        (view) =>
          view.projectId === projectId ||
          (view.projectId === null &&
            view.settings.filters?.some(
              (filter) =>
                filter.field === "project" &&
                filter.operator === "is" &&
                filter.value === projectId,
            )),
      );
      if (projectViews.length > 0)
        await manager.getRepository(SavedViewEntity).remove(projectViews);
      await manager.getRepository(TaskEntity).delete({ workspaceId, projectId });
      await manager.getRepository(ProjectEntity).remove(project);
      return { project: deletedProject, status: "deleted" };
    });
  }

  async updateForWorkspace(
    workspaceId: string,
    projectId: string,
    userId: string,
    input: UpdateProjectInput,
  ): Promise<ProjectUpdateResult> {
    const dataSource = await this.getInitializedDataSource();
    const membership = await this.getWorkspaceMembership(dataSource, workspaceId, userId);

    if (membership === null) {
      return { status: "project_not_found" };
    }

    if (!projectWriteRoles.has(membership.role)) {
      return { status: "forbidden" };
    }

    return dataSource.transaction(async (manager): Promise<ProjectUpdateResult> => {
      const project = await manager.getRepository(ProjectEntity).findOne({
        where: { workspaceId, id: projectId, archivedAt: IsNull() },
        lock: { mode: "pessimistic_write" },
      });
      if (project === null) return { status: "project_not_found" };
      if (input.title !== undefined) {
        project.title = input.title;
      }

      if (input.description !== undefined) {
        project.description = input.description;
      }

      if (input.status !== undefined) {
        project.status = input.status;
      }

      if (input.position !== undefined) {
        project.position = input.position;
      }

      const savedProject = await manager.getRepository(ProjectEntity).save(project);
      const activityEvent = manager.getRepository(ActivityEventEntity).create({
        workspaceId,
        actorUserId: userId,
        eventType: "project.updated",
        entityType: "project",
        entityId: savedProject.id,
        payload: {
          fields: getUpdatedProjectFields(input),
          title: savedProject.title,
        },
      });

      await manager.getRepository(ActivityEventEntity).save(activityEvent);

      return { project: toProjectSummary(savedProject), status: "updated" };
    });
  }

  private async hasWorkspaceMembership(
    dataSource: DataSource,
    workspaceId: string,
    userId: string,
  ): Promise<boolean> {
    const membership = await this.getWorkspaceMembership(dataSource, workspaceId, userId);

    return membership !== null;
  }

  private async getWorkspaceMembership(
    dataSource: DataSource,
    workspaceId: string,
    userId: string,
  ): Promise<WorkspaceMemberEntity | null> {
    return dataSource.getRepository(WorkspaceMemberEntity).findOneBy({
      workspaceId,
      userId,
    });
  }

  private async getInitializedDataSource(): Promise<DataSource> {
    const dataSource = this.dataSourceProvider.getDataSource();

    if (dataSource === null) {
      throw new ServiceUnavailableException("Database is not configured.");
    }

    if (dataSource.isInitialized) {
      return dataSource;
    }

    this.initialization ??= dataSource.initialize();

    try {
      return await this.initialization;
    } catch (error) {
      this.initialization = null;
      throw error;
    }
  }
}

function getUpdatedProjectFields(input: UpdateProjectInput): string[] {
  const fields: string[] = [];

  if (input.title !== undefined) {
    fields.push("title");
  }

  if (input.description !== undefined) {
    fields.push("description");
  }

  if (input.status !== undefined) {
    fields.push("status");
  }

  if (input.position !== undefined) {
    fields.push("position");
  }

  return fields;
}

function toProjectSummary(project: ProjectEntity): ProjectSummary {
  return {
    id: project.id,
    workspaceId: project.workspaceId,
    key: project.key,
    slug: project.slug,
    title: project.title,
    description: project.description,
    status: project.status,
    position: project.position,
    createdByUserId: project.createdByUserId,
    archivedAt: project.archivedAt,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}
