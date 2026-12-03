import type { components, operations } from "@task/api-client";

type PreviewTaskSkillApplyOperation = operations["TaskSkillsController_previewTaskSkillApply"];
type ApplyTaskSkillOperation = operations["TaskSkillsController_applyTaskSkill"];
type CreateTaskSkillOperation = operations["TaskSkillsController_createTaskSkill"];
type CloneTaskSkillOperation = operations["TaskSkillsController_cloneTaskSkill"];
type ArchiveTaskSkillOperation = operations["TaskSkillsController_archiveTaskSkill"];
type UpdateTaskSkillMetadataOperation = operations["TaskSkillsController_updateTaskSkillMetadata"];
type UpdateTaskSkillDefinitionOperation =
  operations["TaskSkillsController_updateTaskSkillDefinition"];
type ListWorkspacesOperation = operations["WorkspacesController_listWorkspaces"];
type GetWorkspaceOperation = operations["WorkspacesController_getWorkspace"];
type ListWorkspaceMembersOperation = operations["WorkspacesController_listMembers"];
type ListWorkspaceStatusesOperation = operations["StatusesController_listStatuses"];
type ListPendingConfirmationRequestsOperation =
  operations["ConfirmationsController_listPendingConfirmationRequests"];
type GetConfirmationRequestOperation = operations["ConfirmationsController_getConfirmationRequest"];
type CreateConfirmationRequestOperation =
  operations["ConfirmationsController_createConfirmationRequest"];
type ConfirmConfirmationRequestOperation =
  operations["ConfirmationsController_confirmConfirmationRequest"];
type ListActiveTaskSkillsOperation = operations["TaskSkillsController_listActiveTaskSkills"];
type GetTaskSkillOperation = operations["TaskSkillsController_getTaskSkill"];
type ListActiveProjectsOperation = operations["ProjectsController_listActiveProjects"];
type GetProjectOperation = operations["ProjectsController_getProject"];
type CreateProjectOperation = operations["ProjectsController_createProject"];
type ArchiveProjectOperation = operations["ProjectsController_archiveProject"];
type UpdateProjectOperation = operations["ProjectsController_updateProject"];
type ListActiveTasksOperation = operations["TasksController_listActiveTasks"];
type ListTaskCommentsOperation = operations["CommentsController_listTaskComments"];
type CreateTaskCommentOperation = operations["CommentsController_createTaskComment"];
type ListTaskAttachmentsOperation = operations["AttachmentsController_listTaskAttachments"];
type CreateTaskLinkAttachmentOperation =
  operations["AttachmentsController_createTaskLinkAttachment"];
type CreateTaskFileAttachmentOperation =
  operations["AttachmentsController_createTaskFileAttachment"];
type CreateTaskTelegramFileAttachmentOperation =
  operations["AttachmentsController_createTaskTelegramFileAttachment"];
type GetTaskOperation = operations["TasksController_getTask"];
type CreateTaskOperation = operations["TasksController_createTask"];
type AddTaskSubtasksOperation = operations["TasksController_addTaskSubtasks"];
type UpdateTaskOperation = operations["TasksController_updateTask"];
type MoveTaskOperation = operations["TasksController_moveTask"];
type ArchiveTaskOperation = operations["TasksController_archiveTask"];
type UpdateTaskStatusOperation = operations["TasksController_updateTaskStatus"];
type UpdateTaskAssigneeOperation = operations["TasksController_updateTaskAssignee"];
type UpdateTaskDueDateOperation = operations["TasksController_updateTaskDueDate"];
type ListIntegrationMcpToolsOperation = operations["IntegrationMcpToolsController_listTools"];
type ExecuteIntegrationMcpToolOperation = operations["IntegrationMcpToolsController_executeTool"];

export type PreviewTaskSkillApplyInput =
  PreviewTaskSkillApplyOperation["requestBody"]["content"]["application/json"];
export type PreviewTaskSkillApplyResponse =
  PreviewTaskSkillApplyOperation["responses"]["200"]["content"]["application/json"];
export type ApplyTaskSkillResponse =
  ApplyTaskSkillOperation["responses"]["201"]["content"]["application/json"];
export type CreateTaskSkillInput =
  CreateTaskSkillOperation["requestBody"]["content"]["application/json"];
export type CreateTaskSkillResponse =
  CreateTaskSkillOperation["responses"]["201"]["content"]["application/json"];
export type CloneTaskSkillInput =
  CloneTaskSkillOperation["requestBody"]["content"]["application/json"];
export type CloneTaskSkillResponse =
  CloneTaskSkillOperation["responses"]["201"]["content"]["application/json"];
export type ArchiveTaskSkillResponse =
  ArchiveTaskSkillOperation["responses"]["200"]["content"]["application/json"];
export type UpdateTaskSkillMetadataInput =
  UpdateTaskSkillMetadataOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskSkillMetadataResponse =
  UpdateTaskSkillMetadataOperation["responses"]["200"]["content"]["application/json"];
export type UpdateTaskSkillDefinitionInput =
  UpdateTaskSkillDefinitionOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskSkillDefinitionResponse =
  UpdateTaskSkillDefinitionOperation["responses"]["200"]["content"]["application/json"];
export type WorkspaceSummaryResponse =
  ListWorkspacesOperation["responses"]["200"]["content"]["application/json"][number];
export type WorkspaceDetailResponse =
  GetWorkspaceOperation["responses"]["200"]["content"]["application/json"];
export type WorkspaceMemberResponse =
  ListWorkspaceMembersOperation["responses"]["200"]["content"]["application/json"][number];
export type WorkspaceStatusResponse =
  ListWorkspaceStatusesOperation["responses"]["200"]["content"]["application/json"][number];
export type ConfirmationRequestSummaryResponse =
  ListPendingConfirmationRequestsOperation["responses"]["200"]["content"]["application/json"][number];
export type ConfirmationRequestDetailResponse =
  GetConfirmationRequestOperation["responses"]["200"]["content"]["application/json"];
export type ConfirmConfirmationRequestResponse =
  ConfirmConfirmationRequestOperation["responses"]["200"]["content"]["application/json"];
export type CreateConfirmationRequestInput =
  CreateConfirmationRequestOperation["requestBody"]["content"]["application/json"];
export type TaskSkillSummaryResponse =
  ListActiveTaskSkillsOperation["responses"]["200"]["content"]["application/json"][number];
export type TaskSkillDetailResponse =
  GetTaskSkillOperation["responses"]["200"]["content"]["application/json"];
export type CreateTaskCommentInput =
  CreateTaskCommentOperation["requestBody"]["content"]["application/json"];
export type CreateTaskLinkAttachmentInput =
  CreateTaskLinkAttachmentOperation["requestBody"]["content"]["application/json"];
export type CreateTaskFileAttachmentInput =
  CreateTaskFileAttachmentOperation["requestBody"]["content"]["application/json"];
export type CreateTaskTelegramFileAttachmentInput =
  CreateTaskTelegramFileAttachmentOperation["requestBody"]["content"]["application/json"];
export type CreateProjectInput =
  CreateProjectOperation["requestBody"]["content"]["application/json"];
export type UpdateProjectInput =
  UpdateProjectOperation["requestBody"]["content"]["application/json"];
export type UpdateProjectResponse =
  UpdateProjectOperation["responses"]["200"]["content"]["application/json"];
export type CreateTaskInput = CreateTaskOperation["requestBody"]["content"]["application/json"];
export type AddTaskSubtasksInput =
  AddTaskSubtasksOperation["requestBody"]["content"]["application/json"];
export type AddTaskSubtasksResponse =
  AddTaskSubtasksOperation["responses"]["201"]["content"]["application/json"];
export type UpdateTaskInput = UpdateTaskOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskResponse =
  UpdateTaskOperation["responses"]["200"]["content"]["application/json"];
export type MoveTaskInput = MoveTaskOperation["requestBody"]["content"]["application/json"];
export type MoveTaskResponse = MoveTaskOperation["responses"]["200"]["content"]["application/json"];
export type UpdateTaskStatusInput =
  UpdateTaskStatusOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskAssigneeInput =
  UpdateTaskAssigneeOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskDueDateInput =
  UpdateTaskDueDateOperation["requestBody"]["content"]["application/json"];
export type ProjectSummaryResponse =
  ListActiveProjectsOperation["responses"]["200"]["content"]["application/json"][number];
export type ProjectDetailResponse =
  GetProjectOperation["responses"]["200"]["content"]["application/json"];
export type ArchiveProjectResponse =
  ArchiveProjectOperation["responses"]["200"]["content"]["application/json"];
export type TaskSummaryResponse =
  ListActiveTasksOperation["responses"]["200"]["content"]["application/json"][number];
export type TaskCommentResponse =
  ListTaskCommentsOperation["responses"]["200"]["content"]["application/json"][number];
export type TaskAttachmentResponse =
  ListTaskAttachmentsOperation["responses"]["200"]["content"]["application/json"][number];
export type TaskDetailResponse =
  GetTaskOperation["responses"]["200"]["content"]["application/json"];
export type ArchiveTaskResponse =
  ArchiveTaskOperation["responses"]["200"]["content"]["application/json"];
export type IntegrationMcpToolDefinitionResponse =
  ListIntegrationMcpToolsOperation["responses"]["200"]["content"]["application/json"][number];
export type ExecuteIntegrationMcpToolInput =
  ExecuteIntegrationMcpToolOperation["requestBody"]["content"]["application/json"];
export type IntegrationMcpToolExecutionResponse =
  ExecuteIntegrationMcpToolOperation["responses"]["200"]["content"]["application/json"];
type TaskSkillApplyPreviewSubtaskResponse =
  components["schemas"]["TaskSkillApplyPreviewSubtaskDto"];

export type TaskBackendFetchInit =
  | {
      method: "GET";
      headers: TaskBackendGetHeaders;
    }
  | {
      method: "POST";
      headers: TaskBackendPostHeaders;
      body: string;
    }
  | {
      method: "PATCH";
      headers: TaskBackendPostHeaders;
      body: string;
    }
  | {
      method: "DELETE";
      headers: TaskBackendGetHeaders;
    };

export type TaskBackendGetHeaders = {
  accept: string;
  "x-task-user-id": string;
};

export type TaskBackendPostHeaders = TaskBackendGetHeaders & {
  "content-type": string;
};

export type TaskBackendFetchResponse = {
  ok: boolean;
  status: number;
  statusText: string;
  json(): Promise<unknown>;
};

export type TaskBackendFetch = (
  input: string,
  init: TaskBackendFetchInit,
) => Promise<TaskBackendFetchResponse>;

export type TaskBackendClientOptions = {
  baseUrl: string;
  fetch?: TaskBackendFetch;
};

export type TaskSkillApplyRequest = {
  workspaceId: string;
  taskSkillId: string;
  userId: string;
  body: PreviewTaskSkillApplyInput;
};

export type CreateTaskSkillRequest = {
  workspaceId: string;
  userId: string;
  body: CreateTaskSkillInput;
};

export type CloneTaskSkillRequest = {
  workspaceId: string;
  taskSkillId: string;
  userId: string;
  body: CloneTaskSkillInput;
};

export type UpdateTaskSkillMetadataRequest = {
  workspaceId: string;
  taskSkillId: string;
  userId: string;
  body: UpdateTaskSkillMetadataInput;
};

export type UpdateTaskSkillDefinitionRequest = {
  workspaceId: string;
  taskSkillId: string;
  userId: string;
  body: UpdateTaskSkillDefinitionInput;
};

export type ArchiveTaskSkillRequest = {
  workspaceId: string;
  taskSkillId: string;
  userId: string;
};

export type ListActiveProjectsRequest = {
  workspaceId: string;
  userId: string;
};

export type ListWorkspaceStatusesRequest = {
  workspaceId: string;
  projectId: string;
  userId: string;
};

export type ListWorkspacesRequest = {
  userId: string;
};

export type GetWorkspaceRequest = {
  workspaceId: string;
  userId: string;
};

export type ListWorkspaceMembersRequest = {
  workspaceId: string;
  userId: string;
};

export type ListIntegrationMcpToolsRequest = {
  workspaceId: string;
  userId: string;
};

export type ExecuteIntegrationMcpToolRequest = {
  workspaceId: string;
  userId: string;
  body: ExecuteIntegrationMcpToolInput;
};

export type ListTaskSkillsRequest = {
  workspaceId: string;
  userId: string;
};

export type ListPendingConfirmationRequestsRequest = {
  workspaceId: string;
  userId: string;
};

export type GetConfirmationRequestRequest = {
  workspaceId: string;
  confirmationRequestId: string;
  userId: string;
};

export type CreateConfirmationRequestRequest = {
  workspaceId: string;
  userId: string;
  body: CreateConfirmationRequestInput;
};

export type CancelConfirmationRequestRequest = {
  workspaceId: string;
  confirmationRequestId: string;
  userId: string;
};

export type ConfirmConfirmationRequestRequest = {
  workspaceId: string;
  confirmationRequestId: string;
  userId: string;
};

export type GetTaskSkillRequest = {
  workspaceId: string;
  taskSkillId: string;
  userId: string;
};

export type GetProjectRequest = {
  workspaceId: string;
  projectId: string;
  userId: string;
};

export type CreateProjectRequest = {
  workspaceId: string;
  userId: string;
  body: CreateProjectInput;
};

export type ArchiveProjectRequest = {
  workspaceId: string;
  projectId: string;
  userId: string;
};

export type UpdateProjectRequest = {
  workspaceId: string;
  projectId: string;
  userId: string;
  body: UpdateProjectInput;
};

export type ListActiveTasksRequest = {
  workspaceId: string;
  projectId: string;
  userId: string;
};

export type ListTaskCommentsRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
};

export type CreateTaskCommentRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
  body: CreateTaskCommentInput;
};

export type ListTaskAttachmentsRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
};

export type CreateTaskLinkAttachmentRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
  body: CreateTaskLinkAttachmentInput;
};

export type CreateTaskFileAttachmentRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
  body: CreateTaskFileAttachmentInput;
};

export type CreateTaskTelegramFileAttachmentRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
  body: CreateTaskTelegramFileAttachmentInput;
};

export type GetTaskRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
};

export type CreateTaskRequest = {
  workspaceId: string;
  projectId: string;
  userId: string;
  body: CreateTaskInput;
};

export type AddTaskSubtasksRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
  body: AddTaskSubtasksInput;
};

export type ArchiveTaskRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
};

export type UpdateTaskRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
  body: UpdateTaskInput;
};

export type MoveTaskRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
  body: MoveTaskInput;
};

export type UpdateTaskStatusRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
  body: UpdateTaskStatusInput;
};

export type UpdateTaskAssigneeRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
  body: UpdateTaskAssigneeInput;
};

export type UpdateTaskDueDateRequest = {
  workspaceId: string;
  projectId: string;
  taskId: string;
  userId: string;
  body: UpdateTaskDueDateInput;
};

export type TaskBackendClient = {
  listWorkspaces(request: ListWorkspacesRequest): Promise<WorkspaceSummaryResponse[]>;
  getWorkspace(request: GetWorkspaceRequest): Promise<WorkspaceDetailResponse>;
  listWorkspaceMembers(request: ListWorkspaceMembersRequest): Promise<WorkspaceMemberResponse[]>;
  listWorkspaceStatuses(request: ListWorkspaceStatusesRequest): Promise<WorkspaceStatusResponse[]>;
  listPendingConfirmationRequests(
    request: ListPendingConfirmationRequestsRequest,
  ): Promise<ConfirmationRequestSummaryResponse[]>;
  getConfirmationRequest(
    request: GetConfirmationRequestRequest,
  ): Promise<ConfirmationRequestDetailResponse>;
  createConfirmationRequest(
    request: CreateConfirmationRequestRequest,
  ): Promise<ConfirmationRequestDetailResponse>;
  cancelConfirmationRequest(
    request: CancelConfirmationRequestRequest,
  ): Promise<ConfirmationRequestDetailResponse>;
  confirmConfirmationRequest(
    request: ConfirmConfirmationRequestRequest,
  ): Promise<ConfirmConfirmationRequestResponse>;
  listTaskSkills(request: ListTaskSkillsRequest): Promise<TaskSkillSummaryResponse[]>;
  getTaskSkill(request: GetTaskSkillRequest): Promise<TaskSkillDetailResponse>;
  createTaskSkill(request: CreateTaskSkillRequest): Promise<CreateTaskSkillResponse>;
  cloneTaskSkill(request: CloneTaskSkillRequest): Promise<CloneTaskSkillResponse>;
  archiveTaskSkill(request: ArchiveTaskSkillRequest): Promise<ArchiveTaskSkillResponse>;
  updateTaskSkillMetadata(
    request: UpdateTaskSkillMetadataRequest,
  ): Promise<UpdateTaskSkillMetadataResponse>;
  updateTaskSkillDefinition(
    request: UpdateTaskSkillDefinitionRequest,
  ): Promise<UpdateTaskSkillDefinitionResponse>;
  listActiveProjects(request: ListActiveProjectsRequest): Promise<ProjectSummaryResponse[]>;
  getProject(request: GetProjectRequest): Promise<ProjectDetailResponse>;
  createProject(request: CreateProjectRequest): Promise<ProjectDetailResponse>;
  archiveProject(request: ArchiveProjectRequest): Promise<ArchiveProjectResponse>;
  updateProject(request: UpdateProjectRequest): Promise<UpdateProjectResponse>;
  listActiveTasks(request: ListActiveTasksRequest): Promise<TaskSummaryResponse[]>;
  listTaskComments(request: ListTaskCommentsRequest): Promise<TaskCommentResponse[]>;
  createTaskComment(request: CreateTaskCommentRequest): Promise<TaskCommentResponse>;
  listTaskAttachments(request: ListTaskAttachmentsRequest): Promise<TaskAttachmentResponse[]>;
  createTaskLinkAttachment(
    request: CreateTaskLinkAttachmentRequest,
  ): Promise<TaskAttachmentResponse>;
  createTaskFileAttachment(
    request: CreateTaskFileAttachmentRequest,
  ): Promise<TaskAttachmentResponse>;
  createTaskTelegramFileAttachment(
    request: CreateTaskTelegramFileAttachmentRequest,
  ): Promise<TaskAttachmentResponse>;
  getTask(request: GetTaskRequest): Promise<TaskDetailResponse>;
  createTask(request: CreateTaskRequest): Promise<TaskDetailResponse>;
  addTaskSubtasks(request: AddTaskSubtasksRequest): Promise<AddTaskSubtasksResponse>;
  updateTask(request: UpdateTaskRequest): Promise<UpdateTaskResponse>;
  moveTask(request: MoveTaskRequest): Promise<MoveTaskResponse>;
  archiveTask(request: ArchiveTaskRequest): Promise<ArchiveTaskResponse>;
  updateTaskStatus(request: UpdateTaskStatusRequest): Promise<TaskDetailResponse>;
  updateTaskAssignee(request: UpdateTaskAssigneeRequest): Promise<TaskDetailResponse>;
  updateTaskDueDate(request: UpdateTaskDueDateRequest): Promise<TaskDetailResponse>;
  previewTaskSkillApply(request: TaskSkillApplyRequest): Promise<PreviewTaskSkillApplyResponse>;
  applyTaskSkill(request: TaskSkillApplyRequest): Promise<ApplyTaskSkillResponse>;
};

export type TaskBackendIntegrationClient = {
  listIntegrationMcpTools(
    request: ListIntegrationMcpToolsRequest,
  ): Promise<IntegrationMcpToolDefinitionResponse[]>;
  executeIntegrationMcpTool(
    request: ExecuteIntegrationMcpToolRequest,
  ): Promise<IntegrationMcpToolExecutionResponse>;
};

export class TaskBackendClientError extends Error {
  readonly status: number;
  readonly responseBody: unknown;

  constructor(status: number, message: string, responseBody: unknown) {
    super(message);
    this.name = "TaskBackendClientError";
    this.status = status;
    this.responseBody = responseBody;
  }
}

export function createTaskBackendClient(
  options: TaskBackendClientOptions,
): TaskBackendClient & TaskBackendIntegrationClient {
  const baseUrl = normalizeBaseUrl(options.baseUrl);
  const fetchImplementation = options.fetch ?? defaultFetch;

  return {
    listWorkspaces: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildWorkspacesPath(),
        request.userId,
        readWorkspaceList,
      ),
    getWorkspace: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildWorkspacePath(request.workspaceId),
        request.userId,
        readWorkspaceDetail,
      ),
    listWorkspaceMembers: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceMembersPath(request.workspaceId),
        request.userId,
        readWorkspaceMemberList,
      ),
    listWorkspaceStatuses: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceStatusesPath(request.workspaceId, request.projectId),
        request.userId,
        readWorkspaceStatusList,
      ),
    listIntegrationMcpTools: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceIntegrationToolsPath(request.workspaceId),
        request.userId,
        readIntegrationMcpToolDefinitionList,
      ),
    executeIntegrationMcpTool: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceIntegrationToolExecutePath(request.workspaceId),
        request.userId,
        request.body,
        readIntegrationMcpToolExecution,
      ),
    listPendingConfirmationRequests: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceConfirmationsPath(request.workspaceId),
        request.userId,
        readConfirmationRequestSummaryList,
      ),
    getConfirmationRequest: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceConfirmationPath(request.workspaceId, request.confirmationRequestId),
        request.userId,
        readConfirmationRequestDetail,
      ),
    createConfirmationRequest: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceConfirmationsPath(request.workspaceId),
        request.userId,
        request.body,
        readConfirmationRequestDetail,
      ),
    cancelConfirmationRequest: (request) =>
      patchJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceConfirmationCancelPath(request.workspaceId, request.confirmationRequestId),
        request.userId,
        {},
        readConfirmationRequestDetail,
      ),
    confirmConfirmationRequest: (request) =>
      patchJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceConfirmationConfirmPath(request.workspaceId, request.confirmationRequestId),
        request.userId,
        {},
        readConfirmationRequestDetail,
      ),
    listTaskSkills: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildTaskSkillsPath(request.workspaceId),
        request.userId,
        readTaskSkillSummaryList,
      ),
    getTaskSkill: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildTaskSkillPath(request.workspaceId, request.taskSkillId),
        request.userId,
        readTaskSkillDetail,
      ),
    createTaskSkill: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildTaskSkillsPath(request.workspaceId),
        request.userId,
        request.body,
        readTaskSkillDetail,
      ),
    cloneTaskSkill: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildTaskSkillClonePath(request.workspaceId, request.taskSkillId),
        request.userId,
        request.body,
        readTaskSkillDetail,
      ),
    archiveTaskSkill: (request) =>
      deleteJson(
        fetchImplementation,
        baseUrl,
        buildTaskSkillPath(request.workspaceId, request.taskSkillId),
        request.userId,
        readTaskSkillDetail,
      ),
    updateTaskSkillMetadata: (request) =>
      patchJson(
        fetchImplementation,
        baseUrl,
        buildTaskSkillPath(request.workspaceId, request.taskSkillId),
        request.userId,
        request.body,
        readTaskSkillDetail,
      ),
    updateTaskSkillDefinition: (request) =>
      patchJson(
        fetchImplementation,
        baseUrl,
        buildTaskSkillDefinitionPath(request.workspaceId, request.taskSkillId),
        request.userId,
        request.body,
        readTaskSkillDetail,
      ),
    listActiveProjects: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceProjectsPath(request.workspaceId),
        request.userId,
        readProjectSummaryList,
      ),
    getProject: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceProjectPath(request.workspaceId, request.projectId),
        request.userId,
        readProjectDetail,
      ),
    createProject: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceProjectsPath(request.workspaceId),
        request.userId,
        request.body,
        readProjectDetail,
      ),
    archiveProject: (request) =>
      deleteJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceProjectPath(request.workspaceId, request.projectId),
        request.userId,
        readProjectDetail,
      ),
    updateProject: (request) =>
      patchJson(
        fetchImplementation,
        baseUrl,
        buildWorkspaceProjectPath(request.workspaceId, request.projectId),
        request.userId,
        request.body,
        readProjectDetail,
      ),
    listActiveTasks: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildProjectTasksPath(request.workspaceId, request.projectId),
        request.userId,
        readTaskSummaryList,
      ),
    listTaskComments: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildTaskCommentsPath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        readTaskCommentList,
      ),
    createTaskComment: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildTaskCommentsPath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        request.body,
        readTaskComment,
      ),
    listTaskAttachments: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildTaskAttachmentsPath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        readTaskAttachmentList,
      ),
    createTaskLinkAttachment: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildTaskAttachmentLinksPath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        request.body,
        readTaskAttachment,
      ),
    createTaskFileAttachment: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildTaskAttachmentFilesPath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        request.body,
        readTaskAttachment,
      ),
    createTaskTelegramFileAttachment: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildTaskAttachmentTelegramFilesPath(
          request.workspaceId,
          request.projectId,
          request.taskId,
        ),
        request.userId,
        request.body,
        readTaskAttachment,
      ),
    getTask: (request) =>
      getJson(
        fetchImplementation,
        baseUrl,
        buildProjectTaskPath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        readTaskDetail,
      ),
    createTask: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildProjectTasksPath(request.workspaceId, request.projectId),
        request.userId,
        request.body,
        readTaskDetail,
      ),
    addTaskSubtasks: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildTaskSubtasksPath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        request.body,
        readTaskDetailList,
      ),
    archiveTask: (request) =>
      deleteJson(
        fetchImplementation,
        baseUrl,
        buildProjectTaskPath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        readTaskDetail,
      ),
    updateTask: (request) =>
      patchJson(
        fetchImplementation,
        baseUrl,
        buildProjectTaskPath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        request.body,
        readTaskDetail,
      ),
    moveTask: (request) =>
      patchJson(
        fetchImplementation,
        baseUrl,
        buildProjectTaskMovePath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        request.body,
        readTaskDetail,
      ),
    updateTaskStatus: (request) =>
      patchJson(
        fetchImplementation,
        baseUrl,
        buildProjectTaskStatusPath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        request.body,
        readTaskDetail,
      ),
    updateTaskAssignee: (request) =>
      patchJson(
        fetchImplementation,
        baseUrl,
        buildProjectTaskAssigneePath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        request.body,
        readTaskDetail,
      ),
    updateTaskDueDate: (request) =>
      patchJson(
        fetchImplementation,
        baseUrl,
        buildProjectTaskDueDatePath(request.workspaceId, request.projectId, request.taskId),
        request.userId,
        request.body,
        readTaskDetail,
      ),
    previewTaskSkillApply: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildTaskSkillApplyPath(request.workspaceId, request.taskSkillId, "preview-apply"),
        request.userId,
        request.body,
        readPreviewTaskSkillApplyResponse,
      ),
    applyTaskSkill: (request) =>
      postJson(
        fetchImplementation,
        baseUrl,
        buildTaskSkillApplyPath(request.workspaceId, request.taskSkillId, "apply"),
        request.userId,
        request.body,
        readApplyTaskSkillResponse,
      ),
  };
}

async function defaultFetch(
  input: string,
  init: TaskBackendFetchInit,
): Promise<TaskBackendFetchResponse> {
  return globalThis.fetch(input, init);
}

async function postJson<ResponseBody>(
  fetchImplementation: TaskBackendFetch,
  baseUrl: string,
  path: string,
  userId: string,
  body:
    | PreviewTaskSkillApplyInput
    | CreateTaskSkillInput
    | CloneTaskSkillInput
    | CreateProjectInput
    | CreateTaskInput
    | AddTaskSubtasksInput
    | CreateTaskCommentInput
    | CreateTaskLinkAttachmentInput
    | CreateTaskFileAttachmentInput
    | CreateTaskTelegramFileAttachmentInput
    | CreateConfirmationRequestInput
    | ExecuteIntegrationMcpToolInput,
  readResponse: (value: unknown) => ResponseBody,
): Promise<ResponseBody> {
  return writeJson(fetchImplementation, baseUrl, path, userId, "POST", body, readResponse);
}

async function patchJson<ResponseBody>(
  fetchImplementation: TaskBackendFetch,
  baseUrl: string,
  path: string,
  userId: string,
  body:
    | UpdateTaskStatusInput
    | UpdateTaskAssigneeInput
    | UpdateTaskDueDateInput
    | UpdateTaskSkillMetadataInput
    | UpdateTaskSkillDefinitionInput
    | UpdateProjectInput
    | UpdateTaskInput
    | MoveTaskInput
    | Record<string, never>,
  readResponse: (value: unknown) => ResponseBody,
): Promise<ResponseBody> {
  return writeJson(fetchImplementation, baseUrl, path, userId, "PATCH", body, readResponse);
}

async function deleteJson<ResponseBody>(
  fetchImplementation: TaskBackendFetch,
  baseUrl: string,
  path: string,
  userId: string,
  readResponse: (value: unknown) => ResponseBody,
): Promise<ResponseBody> {
  const response = await fetchImplementation(`${baseUrl}${path}`, {
    method: "DELETE",
    headers: {
      accept: "application/json",
      "x-task-user-id": userId,
    },
  });
  const responseBody = await response.json();

  if (!response.ok) {
    throw new TaskBackendClientError(
      response.status,
      response.statusText.length === 0
        ? `Backend request failed with ${response.status}`
        : response.statusText,
      responseBody,
    );
  }

  return readResponse(responseBody);
}

async function writeJson<ResponseBody>(
  fetchImplementation: TaskBackendFetch,
  baseUrl: string,
  path: string,
  userId: string,
  method: "POST" | "PATCH",
  body:
    | PreviewTaskSkillApplyInput
    | CreateTaskSkillInput
    | CloneTaskSkillInput
    | CreateProjectInput
    | CreateTaskInput
    | AddTaskSubtasksInput
    | CreateTaskCommentInput
    | CreateTaskLinkAttachmentInput
    | CreateTaskFileAttachmentInput
    | CreateTaskTelegramFileAttachmentInput
    | CreateConfirmationRequestInput
    | ExecuteIntegrationMcpToolInput
    | UpdateTaskStatusInput
    | UpdateTaskAssigneeInput
    | UpdateTaskDueDateInput
    | UpdateTaskSkillMetadataInput
    | UpdateTaskSkillDefinitionInput
    | UpdateProjectInput
    | UpdateTaskInput
    | MoveTaskInput
    | Record<string, never>,
  readResponse: (value: unknown) => ResponseBody,
): Promise<ResponseBody> {
  const response = await fetchImplementation(`${baseUrl}${path}`, {
    method,
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "x-task-user-id": userId,
    },
    body: JSON.stringify(body),
  });
  const responseBody = await response.json();

  if (!response.ok) {
    throw new TaskBackendClientError(
      response.status,
      response.statusText.length === 0
        ? `Backend request failed with ${response.status}`
        : response.statusText,
      responseBody,
    );
  }

  return readResponse(responseBody);
}

async function getJson<ResponseBody>(
  fetchImplementation: TaskBackendFetch,
  baseUrl: string,
  path: string,
  userId: string,
  readResponse: (value: unknown) => ResponseBody,
): Promise<ResponseBody> {
  const response = await fetchImplementation(`${baseUrl}${path}`, {
    method: "GET",
    headers: {
      accept: "application/json",
      "x-task-user-id": userId,
    },
  });
  const responseBody = await response.json();

  if (!response.ok) {
    throw new TaskBackendClientError(
      response.status,
      response.statusText.length === 0
        ? `Backend request failed with ${response.status}`
        : response.statusText,
      responseBody,
    );
  }

  return readResponse(responseBody);
}

function normalizeBaseUrl(baseUrl: string): string {
  const trimmedBaseUrl = baseUrl.trim();

  if (trimmedBaseUrl.length === 0) {
    throw new Error("Backend base URL must not be empty.");
  }

  return trimmedBaseUrl.endsWith("/") ? trimmedBaseUrl.slice(0, -1) : trimmedBaseUrl;
}

function buildTaskSkillApplyPath(
  workspaceId: string,
  taskSkillId: string,
  action: "apply" | "preview-apply",
): string {
  return `/workspaces/${encodeURIComponent(workspaceId)}/task-skills/${encodeURIComponent(taskSkillId)}/${action}`;
}

function buildTaskSkillsPath(workspaceId: string): string {
  return `${buildWorkspacePath(workspaceId)}/task-skills`;
}

function buildTaskSkillPath(workspaceId: string, taskSkillId: string): string {
  return `${buildTaskSkillsPath(workspaceId)}/${encodeURIComponent(taskSkillId)}`;
}

function buildTaskSkillDefinitionPath(workspaceId: string, taskSkillId: string): string {
  return `${buildTaskSkillPath(workspaceId, taskSkillId)}/definition`;
}

function buildTaskSkillClonePath(workspaceId: string, taskSkillId: string): string {
  return `${buildTaskSkillPath(workspaceId, taskSkillId)}/clone`;
}

function buildWorkspacesPath(): string {
  return "/workspaces";
}

function buildWorkspacePath(workspaceId: string): string {
  return `${buildWorkspacesPath()}/${encodeURIComponent(workspaceId)}`;
}

function buildWorkspaceMembersPath(workspaceId: string): string {
  return `${buildWorkspacePath(workspaceId)}/members`;
}

function buildWorkspaceIntegrationToolsPath(workspaceId: string): string {
  return `${buildWorkspacePath(workspaceId)}/integration-tools`;
}

function buildWorkspaceIntegrationToolExecutePath(workspaceId: string): string {
  return `${buildWorkspaceIntegrationToolsPath(workspaceId)}/execute`;
}

function buildWorkspaceProjectsPath(workspaceId: string): string {
  return `${buildWorkspacePath(workspaceId)}/projects`;
}

function buildWorkspaceStatusesPath(workspaceId: string, projectId: string): string {
  return `${buildWorkspaceProjectsPath(workspaceId)}/${encodeURIComponent(projectId)}/statuses`;
}

function buildWorkspaceConfirmationsPath(workspaceId: string): string {
  return `${buildWorkspacePath(workspaceId)}/confirmations`;
}

function buildWorkspaceConfirmationPath(
  workspaceId: string,
  confirmationRequestId: string,
): string {
  return `${buildWorkspaceConfirmationsPath(workspaceId)}/${encodeURIComponent(confirmationRequestId)}`;
}

function buildWorkspaceConfirmationCancelPath(
  workspaceId: string,
  confirmationRequestId: string,
): string {
  return `${buildWorkspaceConfirmationPath(workspaceId, confirmationRequestId)}/cancel`;
}

function buildWorkspaceConfirmationConfirmPath(
  workspaceId: string,
  confirmationRequestId: string,
): string {
  return `${buildWorkspaceConfirmationPath(workspaceId, confirmationRequestId)}/confirm`;
}

function buildWorkspaceProjectPath(workspaceId: string, projectId: string): string {
  return `${buildWorkspaceProjectsPath(workspaceId)}/${encodeURIComponent(projectId)}`;
}

function buildProjectTasksPath(workspaceId: string, projectId: string): string {
  return `${buildWorkspaceProjectPath(workspaceId, projectId)}/tasks`;
}

function buildProjectTaskPath(workspaceId: string, projectId: string, taskId: string): string {
  return `${buildProjectTasksPath(workspaceId, projectId)}/${encodeURIComponent(taskId)}`;
}

function buildTaskSubtasksPath(workspaceId: string, projectId: string, taskId: string): string {
  return `${buildProjectTaskPath(workspaceId, projectId, taskId)}/subtasks`;
}

function buildProjectTaskMovePath(workspaceId: string, projectId: string, taskId: string): string {
  return `${buildProjectTaskPath(workspaceId, projectId, taskId)}/move`;
}

function buildProjectTaskStatusPath(
  workspaceId: string,
  projectId: string,
  taskId: string,
): string {
  return `${buildProjectTaskPath(workspaceId, projectId, taskId)}/status`;
}

function buildProjectTaskAssigneePath(
  workspaceId: string,
  projectId: string,
  taskId: string,
): string {
  return `${buildProjectTaskPath(workspaceId, projectId, taskId)}/assignee`;
}

function buildProjectTaskDueDatePath(
  workspaceId: string,
  projectId: string,
  taskId: string,
): string {
  return `${buildProjectTaskPath(workspaceId, projectId, taskId)}/due-date`;
}

function buildTaskCommentsPath(workspaceId: string, projectId: string, taskId: string): string {
  return `${buildProjectTaskPath(workspaceId, projectId, taskId)}/comments`;
}

function buildTaskAttachmentsPath(workspaceId: string, projectId: string, taskId: string): string {
  return `${buildProjectTaskPath(workspaceId, projectId, taskId)}/attachments`;
}

function buildTaskAttachmentLinksPath(
  workspaceId: string,
  projectId: string,
  taskId: string,
): string {
  return `${buildTaskAttachmentsPath(workspaceId, projectId, taskId)}/links`;
}

function buildTaskAttachmentFilesPath(
  workspaceId: string,
  projectId: string,
  taskId: string,
): string {
  return `${buildTaskAttachmentsPath(workspaceId, projectId, taskId)}/files`;
}

function buildTaskAttachmentTelegramFilesPath(
  workspaceId: string,
  projectId: string,
  taskId: string,
): string {
  return `${buildTaskAttachmentsPath(workspaceId, projectId, taskId)}/telegram-files`;
}

function readProjectSummaryList(value: unknown): ProjectSummaryResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("project summary list must be an array.");
  }

  return value.map(readProjectSummary);
}

function readWorkspaceList(value: unknown): WorkspaceSummaryResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("workspace summary list must be an array.");
  }

  return value.map(readWorkspaceSummary);
}

function readWorkspaceMemberList(value: unknown): WorkspaceMemberResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("workspace member list must be an array.");
  }

  return value.map(readWorkspaceMember);
}

function readWorkspaceStatusList(value: unknown): WorkspaceStatusResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("workspace status list must be an array.");
  }

  return value.map(readWorkspaceStatus);
}

function readIntegrationMcpToolDefinitionList(
  value: unknown,
): IntegrationMcpToolDefinitionResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("integration MCP tool definition list must be an array.");
  }
  return value.map(readIntegrationMcpToolDefinition);
}

function readIntegrationMcpToolDefinition(value: unknown): IntegrationMcpToolDefinitionResponse {
  const record = readRecord(value, "integration MCP tool definition");
  if (readProperty(record, "readOnly") !== true) {
    throw new Error("integration MCP tool definition must be read-only.");
  }
  return {
    description: readString(record, "description"),
    inputSchema: readRecord(
      readProperty(record, "inputSchema"),
      "integration MCP tool input schema",
    ),
    name: readString(record, "name"),
    readOnly: true,
  };
}

function readIntegrationMcpToolExecution(value: unknown): IntegrationMcpToolExecutionResponse {
  const record = readRecord(value, "integration MCP tool execution");
  return {
    name: readString(record, "name"),
    result: readRecord(readProperty(record, "result"), "integration MCP tool result"),
  };
}

function readTaskSkillSummaryList(value: unknown): TaskSkillSummaryResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("task skill summary list must be an array.");
  }

  return value.map(readTaskSkillSummary);
}

function readConfirmationRequestSummaryList(value: unknown): ConfirmationRequestSummaryResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("confirmation request summary list must be an array.");
  }

  return value.map(readConfirmationRequestSummary);
}

function readTaskSummaryList(value: unknown): TaskSummaryResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("task summary list must be an array.");
  }

  return value.map(readTaskSummary);
}

function readTaskDetailList(value: unknown): TaskDetailResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("task detail list must be an array.");
  }

  return value.map(readTaskDetail);
}

function readTaskCommentList(value: unknown): TaskCommentResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("task comment list must be an array.");
  }

  return value.map(readTaskComment);
}

function readTaskAttachmentList(value: unknown): TaskAttachmentResponse[] {
  if (!Array.isArray(value)) {
    throw new Error("task attachment list must be an array.");
  }

  return value.map(readTaskAttachment);
}

function readWorkspaceSummary(value: unknown): WorkspaceSummaryResponse {
  const record = readRecord(value, "workspace summary");

  return {
    id: readString(record, "id"),
    name: readString(record, "name"),
    slug: readString(record, "slug"),
    createdAt: readString(record, "createdAt"),
    updatedAt: readString(record, "updatedAt"),
  };
}

function readWorkspaceDetail(value: unknown): WorkspaceDetailResponse {
  const record = readRecord(value, "workspace detail");
  const description = readOptionalNullableString(record, "description");
  if (description === undefined) {
    throw new Error("workspace detail description must be a string or null.");
  }

  return {
    ...readWorkspaceSummary(record),
    description,
    members: readArray(record, "members").map(readWorkspaceMember),
  };
}

function readWorkspaceMember(value: unknown): WorkspaceMemberResponse {
  const record = readRecord(value, "workspace member");
  const role = readString(record, "role");

  if (role !== "owner" && role !== "admin" && role !== "member" && role !== "guest") {
    throw new Error("Workspace member role is invalid.");
  }

  return {
    id: readString(record, "id"),
    workspaceId: readString(record, "workspaceId"),
    userId: readString(record, "userId"),
    role,
    displayName: readString(record, "displayName"),
    email: readOptionalNullableString(record, "email") ?? null,
    avatarUrl: readOptionalNullableString(record, "avatarUrl") ?? null,
    createdAt: readString(record, "createdAt"),
    updatedAt: readString(record, "updatedAt"),
  };
}

function readWorkspaceStatus(value: unknown): WorkspaceStatusResponse {
  const record = readRecord(value, "workspace status");

  return {
    id: readString(record, "id"),
    workspaceId: readString(record, "workspaceId"),
    projectId: readString(record, "projectId"),
    name: readString(record, "name"),
    color: readString(record, "color"),
    position: readString(record, "position"),
    isDone: readBoolean(record, "isDone"),
    createdAt: readString(record, "createdAt"),
    updatedAt: readString(record, "updatedAt"),
  };
}

function readTaskSkillSummary(value: unknown): TaskSkillSummaryResponse {
  const record = readRecord(value, "task skill summary");

  return {
    id: readString(record, "id"),
    workspaceId: readString(record, "workspaceId"),
    name: readString(record, "name"),
    description: readOptionalNullableString(record, "description") ?? null,
    aliases: readArray(record, "aliases").map(readStringValue),
    createdByUserId: readString(record, "createdByUserId"),
    archivedAt: readOptionalNullableString(record, "archivedAt") ?? null,
    createdAt: readString(record, "createdAt"),
    updatedAt: readString(record, "updatedAt"),
  };
}

function readTaskSkillDetail(value: unknown): TaskSkillDetailResponse {
  const record = readRecord(value, "task skill detail");

  return {
    ...readTaskSkillSummary(record),
    versions: readArray(record, "versions").map(readTaskSkillVersionSummary),
  };
}

function readTaskSkillVersionSummary(value: unknown): TaskSkillDetailResponse["versions"][number] {
  const record = readRecord(value, "task skill version summary");

  return {
    id: readString(record, "id"),
    workspaceId: readString(record, "workspaceId"),
    taskSkillId: readString(record, "taskSkillId"),
    version: readNumber(record, "version"),
    definition: readTaskSkillDefinition(readProperty(record, "definition")),
    createdByUserId: readString(record, "createdByUserId"),
    createdAt: readString(record, "createdAt"),
  };
}

function readConfirmationRequestSummary(value: unknown): ConfirmationRequestSummaryResponse {
  const record = readRecord(value, "confirmation request summary");
  const status = readString(record, "status");

  if (
    status !== "pending" &&
    status !== "confirmed" &&
    status !== "cancelled" &&
    status !== "expired"
  ) {
    throw new Error("Confirmation request status is invalid.");
  }

  return {
    id: readString(record, "id"),
    workspaceId: readString(record, "workspaceId"),
    agentRunId: readString(record, "agentRunId"),
    userId: readString(record, "userId"),
    kind: readString(record, "kind"),
    preview: readRecord(readProperty(record, "preview"), "confirmation request preview"),
    status,
    expiresAt: readString(record, "expiresAt"),
    createdAt: readString(record, "createdAt"),
    updatedAt: readString(record, "updatedAt"),
  };
}

function readConfirmationRequestDetail(value: unknown): ConfirmationRequestDetailResponse {
  return readConfirmationRequestSummary(value);
}

function readTaskComment(value: unknown): TaskCommentResponse {
  const record = readRecord(value, "task comment");
  const parentCommentId = readOptionalNullableString(record, "parentCommentId");
  const agentRunId = readOptionalNullableString(record, "agentRunId");
  if (parentCommentId === undefined) {
    throw new Error("Task comment parentCommentId is missing.");
  }
  if (agentRunId === undefined) {
    throw new Error("Task comment agentRunId is missing.");
  }

  return {
    id: readString(record, "id"),
    workspaceId: readString(record, "workspaceId"),
    taskId: readString(record, "taskId"),
    authorUserId: readString(record, "authorUserId"),
    agentRunId,
    parentCommentId,
    mentionedUserIds: readArray(record, "mentionedUserIds").map(readStringValue),
    body: readString(record, "body"),
    createdAt: readString(record, "createdAt"),
    updatedAt: readString(record, "updatedAt"),
  };
}

function readTaskAttachment(value: unknown): TaskAttachmentResponse {
  const record = readRecord(value, "task attachment");
  const targetType = readString(record, "targetType");
  const kind = readString(record, "kind");
  return {
    createdAt: readString(record, "createdAt"),
    createdByUserId: readNullableString(record, "createdByUserId"),
    externalResourceId: readNullableString(record, "externalResourceId"),
    id: readString(record, "id"),
    kind: readAttachmentKind(kind),
    mimeType: readNullableString(record, "mimeType"),
    modifiedAt: readNullableString(record, "modifiedAt"),
    providerResourceId: readNullableString(record, "providerResourceId"),
    sizeBytes: readNullableString(record, "sizeBytes"),
    source: readAttachmentSource(readString(record, "source")),
    storageKey: readNullableString(record, "storageKey"),
    targetId: readString(record, "targetId"),
    targetType: readAttachmentTargetType(targetType),
    telegramFileId: readNullableString(record, "telegramFileId"),
    title: readNullableString(record, "title"),
    url: readNullableString(record, "url"),
    workspaceId: readString(record, "workspaceId"),
  };
}

function readAttachmentTargetType(value: string): TaskAttachmentResponse["targetType"] {
  if (value !== "task" && value !== "project" && value !== "comment") {
    throw new Error("Attachment targetType is invalid.");
  }

  return value;
}

function readAttachmentKind(value: string): TaskAttachmentResponse["kind"] {
  if (value !== "file" && value !== "link" && value !== "telegram_file") {
    throw new Error("Attachment kind is invalid.");
  }

  return value;
}

function readAttachmentSource(value: string): TaskAttachmentResponse["source"] {
  if (value !== "native" && value !== "google_drive") {
    throw new Error("Attachment source is invalid.");
  }
  return value;
}

function readProjectDetail(value: unknown): ProjectDetailResponse {
  const record = readRecord(value, "project detail");
  const project: ProjectDetailResponse = {
    id: readString(record, "id"),
    workspaceId: readString(record, "workspaceId"),
    key: readString(record, "key"),
    slug: readString(record, "slug"),
    title: readString(record, "title"),
    createdByUserId: readString(record, "createdByUserId"),
    createdAt: readString(record, "createdAt"),
    updatedAt: readString(record, "updatedAt"),
  };
  const description = readOptionalNullableString(record, "description");
  const status = readOptionalNullableString(record, "status");
  const position = readOptionalNullableString(record, "position");
  const archivedAt = readOptionalNullableString(record, "archivedAt");

  if (description !== undefined) {
    project.description = description;
  }

  if (status !== undefined) {
    project.status = status;
  }

  if (position !== undefined) {
    project.position = position;
  }

  if (archivedAt !== undefined) {
    project.archivedAt = archivedAt;
  }

  return project;
}

function readProjectSummary(value: unknown): ProjectSummaryResponse {
  const record = readRecord(value, "project summary");
  const project: ProjectSummaryResponse = {
    id: readString(record, "id"),
    workspaceId: readString(record, "workspaceId"),
    key: readString(record, "key"),
    slug: readString(record, "slug"),
    title: readString(record, "title"),
    createdByUserId: readString(record, "createdByUserId"),
    createdAt: readString(record, "createdAt"),
    updatedAt: readString(record, "updatedAt"),
  };
  const description = readOptionalNullableString(record, "description");
  const status = readOptionalNullableString(record, "status");
  const position = readOptionalNullableString(record, "position");
  const archivedAt = readOptionalNullableString(record, "archivedAt");

  if (description !== undefined) {
    project.description = description;
  }

  if (status !== undefined) {
    project.status = status;
  }

  if (position !== undefined) {
    project.position = position;
  }

  if (archivedAt !== undefined) {
    project.archivedAt = archivedAt;
  }

  return project;
}

function readTaskSummary(value: unknown): TaskSummaryResponse {
  return readTaskDetail(value);
}

function readPreviewTaskSkillApplyResponse(value: unknown): PreviewTaskSkillApplyResponse {
  const record = readRecord(value, "task skill apply preview response");

  return {
    workspaceId: readString(record, "workspaceId"),
    projectId: readString(record, "projectId"),
    taskSkillId: readString(record, "taskSkillId"),
    taskSkillVersionId: readString(record, "taskSkillVersionId"),
    taskSkillVersion: readNumber(record, "taskSkillVersion"),
    rootTaskTitle: readString(record, "rootTaskTitle"),
    subtasks: readArray(record, "subtasks").map(readTaskSkillApplyPreviewSubtask),
  };
}

function readApplyTaskSkillResponse(value: unknown): ApplyTaskSkillResponse {
  const record = readRecord(value, "task skill apply response");

  return {
    workspaceId: readString(record, "workspaceId"),
    projectId: readString(record, "projectId"),
    taskSkillId: readString(record, "taskSkillId"),
    taskSkillVersionId: readString(record, "taskSkillVersionId"),
    taskSkillVersion: readNumber(record, "taskSkillVersion"),
    rootTask: readTaskDetail(readProperty(record, "rootTask")),
    subtasks: readArray(record, "subtasks").map(readTaskDetail),
  };
}

function readTaskSkillApplyPreviewSubtask(value: unknown): TaskSkillApplyPreviewSubtaskResponse {
  const record = readRecord(value, "task skill apply preview subtask");
  const source = readString(record, "source");

  if (source !== "skill" && source !== "added") {
    throw new Error("Task skill apply preview subtask source is invalid.");
  }

  const parsed: TaskSkillApplyPreviewSubtaskResponse = {
    title: readString(record, "title"),
    labels: readArray(record, "labels").map(readStringValue),
    source,
  };
  const description = readOptionalNullableString(record, "description");
  const assigneeUserId = readOptionalNullableString(record, "assigneeUserId");

  if (description !== undefined) parsed.description = description;
  if (assigneeUserId !== undefined) parsed.assigneeUserId = assigneeUserId;
  return parsed;
}

function readTaskSkillDefinition(
  value: unknown,
): TaskSkillDetailResponse["versions"][number]["definition"] {
  const record = readRecord(value, "task skill definition");

  return {
    subtasks: readArray(record, "subtasks").map((subtaskValue) => {
      const subtask = readRecord(subtaskValue, "task skill definition subtask");
      const parsed: TaskSkillDetailResponse["versions"][number]["definition"]["subtasks"][number] =
        {
          title: readString(subtask, "title"),
        };
      const description = readOptionalNullableString(subtask, "description");
      const assigneeUserId = readOptionalNullableString(subtask, "assigneeUserId");
      const labelsValue = readProperty(subtask, "labels");

      if (description !== undefined) parsed.description = description;
      if (assigneeUserId !== undefined) parsed.assigneeUserId = assigneeUserId;
      if (labelsValue !== undefined) {
        parsed.labels = readArray(subtask, "labels").map(readStringValue);
      }
      return parsed;
    }),
  };
}

function readTaskDetail(value: unknown): TaskDetailResponse {
  const record = readRecord(value, "task detail");
  const task: TaskDetailResponse = {
    id: readString(record, "id"),
    workspaceId: readString(record, "workspaceId"),
    projectId: readString(record, "projectId"),
    number: readNumber(record, "number"),
    title: readString(record, "title"),
    createdByUserId: readString(record, "createdByUserId"),
    position: readString(record, "position"),
    metadata: readRecord(readProperty(record, "metadata"), "task metadata"),
    createdAt: readString(record, "createdAt"),
    updatedAt: readString(record, "updatedAt"),
  };
  const component = readOptionalNullableString(record, "component");
  if (component !== undefined) task.component = component;
  const parentTaskId = readOptionalNullableString(record, "parentTaskId");
  const description = readOptionalNullableString(record, "description");
  const statusId = readOptionalNullableString(record, "statusId");
  const assigneeUserId = readOptionalNullableString(record, "assigneeUserId");
  const dueAt = readOptionalNullableString(record, "dueAt");
  const sourceSkillId = readOptionalNullableString(record, "sourceSkillId");
  const sourceSkillVersionId = readOptionalNullableString(record, "sourceSkillVersionId");
  const archivedAt = readOptionalNullableString(record, "archivedAt");

  if (parentTaskId !== undefined) {
    task.parentTaskId = parentTaskId;
  }

  if (description !== undefined) {
    task.description = description;
  }

  if (statusId !== undefined) {
    task.statusId = statusId;
  }

  if (assigneeUserId !== undefined) {
    task.assigneeUserId = assigneeUserId;
  }

  if (dueAt !== undefined) {
    task.dueAt = dueAt;
  }

  if (sourceSkillId !== undefined) {
    task.sourceSkillId = sourceSkillId;
  }

  if (sourceSkillVersionId !== undefined) {
    task.sourceSkillVersionId = sourceSkillVersionId;
  }

  if (archivedAt !== undefined) {
    task.archivedAt = archivedAt;
  }

  return task;
}

function readRecord(value: unknown, label: string): Record<string, unknown> {
  if (!isUnknownRecord(value)) {
    throw new Error(`${label} must be an object.`);
  }

  return value;
}

function isUnknownRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readProperty(record: Record<string, unknown>, propertyName: string): unknown {
  return record[propertyName];
}

function readString(record: Record<string, unknown>, propertyName: string): string {
  const value = readProperty(record, propertyName);

  if (typeof value !== "string") {
    throw new Error(`${propertyName} must be a string.`);
  }

  return value;
}

function readStringValue(value: unknown): string {
  if (typeof value !== "string") {
    throw new Error("value must be a string.");
  }

  return value;
}

function readNumber(record: Record<string, unknown>, propertyName: string): number {
  const value = readProperty(record, propertyName);

  if (typeof value !== "number") {
    throw new Error(`${propertyName} must be a number.`);
  }

  return value;
}

function readBoolean(record: Record<string, unknown>, propertyName: string): boolean {
  const value = readProperty(record, propertyName);

  if (typeof value !== "boolean") {
    throw new Error(`${propertyName} must be a boolean.`);
  }

  return value;
}

function readArray(record: Record<string, unknown>, propertyName: string): unknown[] {
  const value = readProperty(record, propertyName);

  if (!Array.isArray(value)) {
    throw new Error(`${propertyName} must be an array.`);
  }

  return value;
}

function readOptionalNullableString(
  record: Record<string, unknown>,
  propertyName: string,
): string | null | undefined {
  const value = readProperty(record, propertyName);

  if (value === undefined || value === null) {
    return value;
  }

  if (typeof value !== "string") {
    throw new Error(`${propertyName} must be a string or null.`);
  }

  return value;
}

function readNullableString(record: Record<string, unknown>, propertyName: string): string | null {
  const value = readOptionalNullableString(record, propertyName);
  if (value === undefined) throw new Error(`${propertyName} is missing.`);
  return value;
}
