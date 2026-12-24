import type { components, operations } from "./generated/openapi.js";

export type AgentRunSummary = components["schemas"]["AgentRunSummaryDto"];
export type AgentRunDetail = components["schemas"]["AgentRunDetailDto"];
export type AgentChatSummary = components["schemas"]["AgentChatSummaryDto"];
export type AgentChatDetail = components["schemas"]["AgentChatDetailDto"];
export type UpdateAgentChatInput = components["schemas"]["UpdateAgentChatDto"];
export type DashboardOverview = components["schemas"]["DashboardOverviewDto"];
export type SearchPage = components["schemas"]["SearchPageDto"];
export type ConfirmationRequestSummary = components["schemas"]["ConfirmationRequestSummaryDto"];
export type ConfirmationRequestDetail = components["schemas"]["ConfirmationRequestDetailDto"];
export type CreateTaskCommentInput = components["schemas"]["CreateTaskCommentDto"];
export type CreateTaskFileAttachmentInput = components["schemas"]["CreateTaskFileAttachmentDto"];
export type CreateTaskLinkAttachmentInput = components["schemas"]["CreateTaskLinkAttachmentDto"];
export type CreateTaskTelegramFileAttachmentInput =
  components["schemas"]["CreateTaskTelegramFileAttachmentDto"];
export type HealthResponse = components["schemas"]["HealthResponseDto"];
export type AuthUser = components["schemas"]["AuthUserDto"];
export type AuthSession = components["schemas"]["AuthSessionDto"];
export type AuthSessionInfo = components["schemas"]["AuthSessionInfoDto"];
export type RegisterInput = components["schemas"]["RegisterDto"];
export type LoginInput = components["schemas"]["LoginDto"];
export type ProjectDetail = components["schemas"]["ProjectDetailDto"];
export type ProjectMatrix = components["schemas"]["ProjectMatrixDto"];
export type ProjectSummary = components["schemas"]["ProjectSummaryDto"];
export type SavedView = components["schemas"]["SavedViewDto"];
export type TaskAttachment = components["schemas"]["TaskAttachmentDto"];
export type TaskActivityEvent = components["schemas"]["TaskActivityEventDto"];
export type NotificationFeed = components["schemas"]["NotificationFeedDto"];
export type NotificationItem = components["schemas"]["NotificationItemDto"];
export type TaskSubscription = components["schemas"]["TaskSubscriptionDto"];
export type TaskComment = components["schemas"]["TaskCommentDto"];
export type TaskDetail = components["schemas"]["TaskDetailDto"];
export type TaskSummary = components["schemas"]["TaskSummaryDto"];
export type TaskTablePage = components["schemas"]["TaskTablePageDto"];
export type TaskSkillSummary = components["schemas"]["TaskSkillSummaryDto"];
export type TaskSkillDetail = components["schemas"]["TaskSkillDetailDto"];
export type TaskSkillVersionSummary = components["schemas"]["TaskSkillVersionSummaryDto"];
export type TaskSkillDefinition = components["schemas"]["TaskSkillDefinitionDto"];
export type TaskSkillSubtaskDefinition = components["schemas"]["TaskSkillSubtaskDefinitionDto"];
export type TaskSkillApplyPreview = components["schemas"]["TaskSkillApplyPreviewDto"];
export type TaskSkillApplyResult = components["schemas"]["TaskSkillApplyResultDto"];
export type WorkspaceStatus = components["schemas"]["WorkspaceStatusDto"];
export type WorkspaceSummary = components["schemas"]["WorkspaceSummaryDto"];
export type WorkspaceDetail = components["schemas"]["WorkspaceDetailDto"];
export type WorkspaceMember = components["schemas"]["WorkspaceMemberDto"];
export type CreateWorkspaceInput = components["schemas"]["CreateWorkspaceDto"];
export type CreateWorkspaceStatusInput = components["schemas"]["CreateWorkspaceStatusDto"];
export type UpdateWorkspaceStatusInput = components["schemas"]["UpdateWorkspaceStatusDto"];
export type ReorderWorkspaceStatusesInput = components["schemas"]["ReorderWorkspaceStatusesDto"];
export type UpdateWorkspaceMemberRoleInput = components["schemas"]["UpdateWorkspaceMemberRoleDto"];
export type UpdateWorkspaceInput = components["schemas"]["UpdateWorkspaceDto"];
export type VerifyTelegramMiniAppInitDataInput =
  components["schemas"]["VerifyTelegramMiniAppInitDataDto"];
export type LinkedTelegramIdentity = components["schemas"]["LinkedTelegramIdentityDto"];
export type TelegramIdentityLinkStatus = components["schemas"]["TelegramIdentityLinkStatusDto"];
export type WorkspaceInvitation = components["schemas"]["WorkspaceInvitationDto"];
export type IntegrationCatalogItem = components["schemas"]["IntegrationCatalogItemDto"];
export type WorkspaceIntegration = components["schemas"]["WorkspaceIntegrationDto"];
export type WorkspaceIntegrationConnection =
  components["schemas"]["WorkspaceIntegrationConnectionDto"];
export type UpdateTelegramConnectionSettingsInput =
  components["schemas"]["UpdateTelegramConnectionSettingsDto"];
export type CompleteGoogleDriveOAuthInput = components["schemas"]["CompleteGoogleDriveOAuthDto"];
export type GoogleDriveOAuthCompletion = components["schemas"]["GoogleDriveOAuthCompletionDto"];
export type GoogleDriveAuthorizationStart =
  components["schemas"]["GoogleDriveAuthorizationStartDto"];
export type GoogleDrivePickerSession = components["schemas"]["GoogleDrivePickerSessionDto"];
export type SelectGoogleDriveRootFolderInput =
  components["schemas"]["SelectGoogleDriveRootFolderDto"];
export type GoogleDriveRootFolder = components["schemas"]["GoogleDriveRootFolderDto"];
export type GoogleDriveFolderAssignment = components["schemas"]["GoogleDriveFolderAssignmentDto"];
export type GoogleDriveFolderAssignmentResponse =
  components["schemas"]["GoogleDriveFolderAssignmentResponseDto"];
export type SelectGoogleDriveFolderInput = components["schemas"]["SelectGoogleDriveFolderDto"];
export type CompleteYandexDiskOAuthInput = components["schemas"]["CompleteYandexDiskOAuthDto"];
export type YandexDiskOAuthCompletion = components["schemas"]["YandexDiskOAuthCompletionDto"];
export type YandexDiskAuthorizationStart = components["schemas"]["YandexDiskAuthorizationStartDto"];
export type SelectYandexDiskRootFolderInput =
  components["schemas"]["SelectYandexDiskRootFolderDto"];
export type YandexDiskRootFolder = components["schemas"]["YandexDiskRootFolderDto"];
export type YandexDiskFolderAssignment = components["schemas"]["YandexDiskFolderAssignmentDto"];
export type YandexDiskFolderAssignmentResponse =
  components["schemas"]["YandexDiskFolderAssignmentResponseDto"];
export type SelectYandexDiskFolderInput = components["schemas"]["SelectYandexDiskFolderDto"];
export type TelegramConnectToken = components["schemas"]["TelegramConnectTokenDto"];
export type TelegramBrowserConnectAuthInput =
  components["schemas"]["TelegramBrowserConnectAuthDto"];
export type CompleteTelegramBrowserConnectInput =
  components["schemas"]["CompleteTelegramBrowserConnectDto"];
export type TelegramBrowserConnectWorkspace =
  components["schemas"]["TelegramBrowserConnectWorkspaceDto"];
export type TelegramBrowserConnectPreview =
  components["schemas"]["TelegramBrowserConnectPreviewDto"];
export type TelegramBrowserConnectResult = components["schemas"]["TelegramBrowserConnectResultDto"];
export type InvitationPreview = components["schemas"]["InvitationPreviewDto"];
export type AcceptInvitationResult = components["schemas"]["AcceptInvitationResultDto"];

type CreateProjectOperation = operations["ProjectsController_createProject"];
type ArchiveProjectOperation = operations["ProjectsController_archiveProject"];
type DeleteProjectOperation = operations["ProjectsController_deleteProject"];
type UpdateProjectOperation = operations["ProjectsController_updateProject"];
type GetProjectMatrixOperation = operations["ProjectMatrixController_getProjectMatrix"];
type GetIssueOperation = operations["IssuesController_getIssue"];
type CreateTaskOperation = operations["TasksController_createTask"];
type UpdateTaskOperation = operations["TasksController_updateTask"];
type AddTaskSubtasksOperation = operations["TasksController_addTaskSubtasks"];
type MoveTaskOperation = operations["TasksController_moveTask"];
type UpdateTaskAssigneeOperation = operations["TasksController_updateTaskAssignee"];
type UpdateTaskDueDateOperation = operations["TasksController_updateTaskDueDate"];
type UpdateTaskStatusOperation = operations["TasksController_updateTaskStatus"];
type ListMyTasksOperation = operations["DashboardController_listMyTasks"];
type SearchOperation = operations["SearchController_search"];
type ListTaskTableOperation = operations["TasksController_listTaskTable"];
type BulkUpdateTasksOperation = operations["TasksController_bulkUpdateTasks"];
type CreateTaskSkillOperation = operations["TaskSkillsController_createTaskSkill"];
type CloneTaskSkillOperation = operations["TaskSkillsController_cloneTaskSkill"];
type GetTaskSkillOperation = operations["TaskSkillsController_getTaskSkill"];
type ArchiveTaskSkillOperation = operations["TaskSkillsController_archiveTaskSkill"];
type UpdateTaskSkillMetadataOperation = operations["TaskSkillsController_updateTaskSkillMetadata"];
type UpdateTaskSkillDefinitionOperation =
  operations["TaskSkillsController_updateTaskSkillDefinition"];
type PreviewTaskSkillApplyOperation = operations["TaskSkillsController_previewTaskSkillApply"];
type ApplyTaskSkillOperation = operations["TaskSkillsController_applyTaskSkill"];
type CreateWorkspaceStatusOperation = operations["StatusesController_createStatus"];
type UpdateWorkspaceStatusOperation = operations["StatusesController_updateStatus"];
type ReorderWorkspaceStatusesOperation = operations["StatusesController_reorderStatuses"];
type CreateWorkspaceOperation = operations["WorkspacesController_createWorkspace"];
type DeleteWorkspaceOperation = operations["WorkspacesController_deleteWorkspace"];
type UpdateWorkspaceMemberRoleOperation = operations["WorkspacesController_updateMemberRole"];
type RemoveWorkspaceMemberOperation = operations["WorkspacesController_removeMember"];
type UpdateWorkspaceOperation = operations["WorkspacesController_updateWorkspace"];
type CreateWorkspaceInvitationOperation = operations["WorkspaceInvitationsController_create"];
type CreateSavedViewOperation = operations["ViewsController_create"];
type UpdateSavedViewOperation = operations["ViewsController_update"];
type ListAgentChatsOperation = operations["AgentChatsController_list"];
type InstallWorkspaceIntegrationOperation = operations["IntegrationsController_install"];
type UninstallWorkspaceIntegrationOperation = operations["IntegrationsController_uninstall"];
type UpdateTelegramConnectionSettingsOperation =
  operations["IntegrationsController_updateTelegramConnectionSettings"];
type StartGoogleDriveOAuthOperation = operations["GoogleDriveOAuthController_start"];
type CompleteGoogleDriveOAuthOperation = operations["GoogleDriveOAuthCallbackController_complete"];
type CreateGoogleDrivePickerSessionOperation =
  operations["GoogleDriveOAuthController_createPickerSession"];
type SelectGoogleDriveRootFolderOperation =
  operations["GoogleDriveOAuthController_selectRootFolder"];
type GetGoogleDriveFolderAssignmentOperation =
  operations["GoogleDriveOAuthController_getFolderAssignment"];
type SelectGoogleDriveFolderOperation = operations["GoogleDriveOAuthController_selectFolder"];
type StartYandexDiskOAuthOperation = operations["YandexDiskOAuthController_start"];
type CompleteYandexDiskOAuthOperation = operations["YandexDiskOAuthCallbackController_complete"];
type SelectYandexDiskRootFolderOperation = operations["YandexDiskOAuthController_selectRootFolder"];
type GetYandexDiskFolderAssignmentOperation =
  operations["YandexDiskOAuthController_getFolderAssignment"];
type SelectYandexDiskFolderOperation = operations["YandexDiskOAuthController_selectFolder"];
type UploadTaskFileOperation = operations["AttachmentsController_uploadTaskFile"];
type CreateTelegramConnectTokenOperation = operations["TelegramConnectController_createToken"];
type PreviewTelegramBrowserConnectOperation =
  operations["TelegramBrowserConnectController_previewBrowserConnection"];
type CompleteTelegramBrowserConnectOperation =
  operations["TelegramBrowserConnectController_completeBrowserConnection"];

export type CreateProjectInput =
  CreateProjectOperation["requestBody"]["content"]["application/json"];
export type ArchiveProjectResponse =
  ArchiveProjectOperation["responses"]["200"]["content"]["application/json"];
export type DeleteProjectResponse =
  DeleteProjectOperation["responses"]["200"]["content"]["application/json"];
export type UpdateProjectInput =
  UpdateProjectOperation["requestBody"]["content"]["application/json"];
export type UpdateProjectResponse =
  UpdateProjectOperation["responses"]["200"]["content"]["application/json"];
export type CreateTaskInput = CreateTaskOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskInput = UpdateTaskOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskResponse =
  UpdateTaskOperation["responses"]["200"]["content"]["application/json"];
export type AddTaskSubtasksInput =
  AddTaskSubtasksOperation["requestBody"]["content"]["application/json"];
export type MoveTaskInput = MoveTaskOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskAssigneeInput =
  UpdateTaskAssigneeOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskDueDateInput =
  UpdateTaskDueDateOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskStatusInput =
  UpdateTaskStatusOperation["requestBody"]["content"]["application/json"];
export type BulkUpdateTasksInput =
  BulkUpdateTasksOperation["requestBody"]["content"]["application/json"];
export type CreateTaskSkillInput =
  CreateTaskSkillOperation["requestBody"]["content"]["application/json"];
export type CloneTaskSkillInput =
  CloneTaskSkillOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskSkillMetadataInput =
  UpdateTaskSkillMetadataOperation["requestBody"]["content"]["application/json"];
export type UpdateTaskSkillDefinitionInput =
  UpdateTaskSkillDefinitionOperation["requestBody"]["content"]["application/json"];
export type PreviewTaskSkillApplyInput =
  PreviewTaskSkillApplyOperation["requestBody"]["content"]["application/json"];
export type ApplyTaskSkillInput =
  ApplyTaskSkillOperation["requestBody"]["content"]["application/json"];
export type CreateTaskSkillResponse =
  CreateTaskSkillOperation["responses"]["201"]["content"]["application/json"];
export type CloneTaskSkillResponse =
  CloneTaskSkillOperation["responses"]["201"]["content"]["application/json"];
export type GetTaskSkillResponse =
  GetTaskSkillOperation["responses"]["200"]["content"]["application/json"];
export type ArchiveTaskSkillResponse =
  ArchiveTaskSkillOperation["responses"]["200"]["content"]["application/json"];
export type UpdateTaskSkillMetadataResponse =
  UpdateTaskSkillMetadataOperation["responses"]["200"]["content"]["application/json"];
export type UpdateTaskSkillDefinitionResponse =
  UpdateTaskSkillDefinitionOperation["responses"]["200"]["content"]["application/json"];
export type PreviewTaskSkillApplyResponse =
  PreviewTaskSkillApplyOperation["responses"]["200"]["content"]["application/json"];
export type ApplyTaskSkillResponse =
  ApplyTaskSkillOperation["responses"]["201"]["content"]["application/json"];
export type CreateWorkspaceStatusResponse =
  CreateWorkspaceStatusOperation["responses"]["201"]["content"]["application/json"];
export type UpdateWorkspaceStatusResponse =
  UpdateWorkspaceStatusOperation["responses"]["200"]["content"]["application/json"];
export type ReorderWorkspaceStatusesResponse =
  ReorderWorkspaceStatusesOperation["responses"]["200"]["content"]["application/json"];
export type CreateWorkspaceResponse =
  CreateWorkspaceOperation["responses"]["201"]["content"]["application/json"];
export type DeleteWorkspaceResponse =
  DeleteWorkspaceOperation["responses"]["200"]["content"]["application/json"];
export type UpdateWorkspaceMemberRoleResponse =
  UpdateWorkspaceMemberRoleOperation["responses"]["200"]["content"]["application/json"];
export type RemoveWorkspaceMemberResponse =
  RemoveWorkspaceMemberOperation["responses"]["200"]["content"]["application/json"];
export type UpdateWorkspaceResponse =
  UpdateWorkspaceOperation["responses"]["200"]["content"]["application/json"];
export type CreateWorkspaceInvitationInput =
  CreateWorkspaceInvitationOperation["requestBody"]["content"]["application/json"];
export type CreateSavedViewInput =
  CreateSavedViewOperation["requestBody"]["content"]["application/json"];
export type UpdateSavedViewInput =
  UpdateSavedViewOperation["requestBody"]["content"]["application/json"];

export type LinkTelegramMiniAppIdentityRequestInput = {
  body: VerifyTelegramMiniAppInitDataInput;
};

export type TaskApiRequestHeaders = {
  accept: "application/json";
  "content-type"?: "application/json" | "application/octet-stream";
  "x-task-file-mime-type"?: string;
  "x-task-file-name"?: string;
  "x-task-user-id"?: string;
};

export type TaskApiRequestInit = {
  body?: ArrayBuffer | string;
  headers: TaskApiRequestHeaders;
  method: "DELETE" | "GET" | "PATCH" | "POST" | "PUT";
};

export type TaskApiResponse = {
  json(): Promise<unknown>;
  ok: boolean;
  status: number;
  statusText: string;
  text(): Promise<string>;
};

export type TaskApiFetch = (url: string, init: TaskApiRequestInit) => Promise<TaskApiResponse>;

export type TaskApiClientOptions = {
  baseUrl: string;
  fetch: TaskApiFetch;
  trustedUserId?: string;
};

export type WorkspaceScopedInput = {
  workspaceId: string;
};
export type GetIssueRequestInput = WorkspaceScopedInput & GetIssueOperation["parameters"]["path"];
export type ListMyTasksRequestInput = WorkspaceScopedInput &
  NonNullable<ListMyTasksOperation["parameters"]["query"]>;
export type SearchRequestInput = WorkspaceScopedInput &
  NonNullable<SearchOperation["parameters"]["query"]>;
export type ListTaskTableRequestInput = ProjectScopedInput &
  NonNullable<ListTaskTableOperation["parameters"]["query"]>;
export type MyTasksPage = components["schemas"]["MyTasksPageDto"];
export type ConfirmationRequestScopedInput = WorkspaceScopedInput & {
  confirmationRequestId: string;
};

export type AgentRunScopedInput = WorkspaceScopedInput & {
  agentRunId: string;
};
export type AgentChatScopedInput = WorkspaceScopedInput & { chatId: string };
export type ListAgentChatsRequestInput = WorkspaceScopedInput &
  NonNullable<ListAgentChatsOperation["parameters"]["query"]>;
export type UpdateAgentChatRequestInput = AgentChatScopedInput & { body: UpdateAgentChatInput };

export type ProjectScopedInput = WorkspaceScopedInput & {
  projectId: string;
};

export type GetProjectMatrixRequestInput = WorkspaceScopedInput &
  NonNullable<GetProjectMatrixOperation["parameters"]["path"]>;

export type CreateProjectRequestInput = WorkspaceScopedInput & {
  body: CreateProjectInput;
};

export type ArchiveProjectRequestInput = WorkspaceScopedInput & {
  projectId: string;
};
export type DeleteProjectRequestInput = ProjectScopedInput;

export type UpdateProjectRequestInput = ProjectScopedInput & {
  body: UpdateProjectInput;
};

export type CreateTaskRequestInput = ProjectScopedInput & {
  body: CreateTaskInput;
};

export type ArchiveTaskRequestInput = ProjectScopedInput & {
  taskId: string;
};

export type UpdateTaskRequestInput = ArchiveTaskRequestInput & {
  body: UpdateTaskInput;
};

export type AddTaskSubtasksRequestInput = TaskScopedInput & {
  body: AddTaskSubtasksInput;
};

export type MoveTaskRequestInput = TaskScopedInput & {
  body: MoveTaskInput;
};

export type UpdateTaskAssigneeRequestInput = TaskScopedInput & {
  body: UpdateTaskAssigneeInput;
};

export type UpdateTaskDueDateRequestInput = TaskScopedInput & {
  body: UpdateTaskDueDateInput;
};

export type UpdateTaskStatusRequestInput = TaskScopedInput & {
  body: UpdateTaskStatusInput;
};
export type BulkUpdateTasksRequestInput = ProjectScopedInput & { body: BulkUpdateTasksInput };

export type TaskScopedInput = ArchiveTaskRequestInput;

export type UploadTaskFileRequestInput = TaskScopedInput & {
  bytes: ArrayBuffer;
  fileName: string;
  mimeType: string;
};

export type UploadTaskFileResponse =
  UploadTaskFileOperation["responses"]["201"]["content"]["application/json"];

export type TaskSkillScopedInput = WorkspaceScopedInput & {
  taskSkillId: string;
};
export type CreateTaskSkillRequestInput = WorkspaceScopedInput & { body: CreateTaskSkillInput };
export type CloneTaskSkillRequestInput = TaskSkillScopedInput & { body: CloneTaskSkillInput };
export type UpdateTaskSkillMetadataRequestInput = TaskSkillScopedInput & {
  body: UpdateTaskSkillMetadataInput;
};
export type UpdateTaskSkillDefinitionRequestInput = TaskSkillScopedInput & {
  body: UpdateTaskSkillDefinitionInput;
};
export type PreviewTaskSkillApplyRequestInput = TaskSkillScopedInput & {
  body: PreviewTaskSkillApplyInput;
};
export type ApplyTaskSkillRequestInput = TaskSkillScopedInput & {
  body: ApplyTaskSkillInput;
};

export type CreateTaskCommentRequestInput = TaskScopedInput & {
  body: CreateTaskCommentInput;
};

export type CreateTaskLinkAttachmentRequestInput = TaskScopedInput & {
  body: CreateTaskLinkAttachmentInput;
};

export type CreateTaskFileAttachmentRequestInput = TaskScopedInput & {
  body: CreateTaskFileAttachmentInput;
};

export type CreateTaskTelegramFileAttachmentRequestInput = TaskScopedInput & {
  body: CreateTaskTelegramFileAttachmentInput;
};
export type WorkspaceStatusScopedInput = ProjectScopedInput & { statusId: string };
export type CreateWorkspaceStatusRequestInput = ProjectScopedInput & {
  body: CreateWorkspaceStatusInput;
};
export type UpdateWorkspaceStatusRequestInput = WorkspaceStatusScopedInput & {
  body: UpdateWorkspaceStatusInput;
};
export type ReorderWorkspaceStatusesRequestInput = ProjectScopedInput & {
  body: ReorderWorkspaceStatusesInput;
};
export type UpdateWorkspaceMemberRoleRequestInput = WorkspaceScopedInput & {
  memberId: string;
  body: UpdateWorkspaceMemberRoleInput;
};
export type WorkspaceMemberScopedInput = WorkspaceScopedInput & { memberId: string };
export type CreateWorkspaceRequestInput = { body: CreateWorkspaceInput };
export type UpdateWorkspaceRequestInput = WorkspaceScopedInput & { body: UpdateWorkspaceInput };
export type CreateWorkspaceInvitationRequestInput = WorkspaceScopedInput & {
  body: CreateWorkspaceInvitationInput;
};
export type WorkspaceInvitationScopedInput = WorkspaceScopedInput & { invitationId: string };
export type InvitationTokenInput = { token: string };
export type SavedViewScopedInput = WorkspaceScopedInput & { viewId: string };
export type CreateSavedViewRequestInput = WorkspaceScopedInput & { body: CreateSavedViewInput };
export type UpdateSavedViewRequestInput = SavedViewScopedInput & { body: UpdateSavedViewInput };
export type InstallWorkspaceIntegrationRequestInput = WorkspaceScopedInput & {
  pluginKey: string;
};
export type UninstallWorkspaceIntegrationRequestInput = WorkspaceScopedInput & {
  integrationId: string;
};
export type InstallWorkspaceIntegrationResponse =
  InstallWorkspaceIntegrationOperation["responses"]["201"]["content"]["application/json"];
export type UninstallWorkspaceIntegrationResponse =
  UninstallWorkspaceIntegrationOperation["responses"]["200"]["content"]["application/json"];
export type UpdateTelegramConnectionSettingsRequestInput = WorkspaceScopedInput & {
  integrationId: string;
  connectionId: string;
  body: UpdateTelegramConnectionSettingsInput;
};
export type UpdateTelegramConnectionSettingsResponse =
  UpdateTelegramConnectionSettingsOperation["responses"]["200"]["content"]["application/json"];
export type StartGoogleDriveOAuthRequestInput = WorkspaceScopedInput & { integrationId: string };
export type StartGoogleDriveOAuthResponse =
  StartGoogleDriveOAuthOperation["responses"]["201"]["content"]["application/json"];
export type CompleteGoogleDriveOAuthRequestInput = { body: CompleteGoogleDriveOAuthInput };
export type CompleteGoogleDriveOAuthResponse =
  CompleteGoogleDriveOAuthOperation["responses"]["201"]["content"]["application/json"];
export type CreateGoogleDrivePickerSessionRequestInput = WorkspaceScopedInput & {
  integrationId: string;
};
export type CreateGoogleDrivePickerSessionResponse =
  CreateGoogleDrivePickerSessionOperation["responses"]["200"]["content"]["application/json"];
export type SelectGoogleDriveRootFolderRequestInput = WorkspaceScopedInput & {
  body: SelectGoogleDriveRootFolderInput;
  integrationId: string;
};
export type SelectGoogleDriveRootFolderResponse =
  SelectGoogleDriveRootFolderOperation["responses"]["200"]["content"]["application/json"];
export type GoogleDriveFolderScopedInput = WorkspaceScopedInput & {
  integrationId: string;
  targetId: string;
  targetType: "project" | "task";
};
export type GetGoogleDriveFolderAssignmentRequestInput = GoogleDriveFolderScopedInput;
export type GetGoogleDriveFolderAssignmentResponse =
  GetGoogleDriveFolderAssignmentOperation["responses"]["200"]["content"]["application/json"];
export type SelectGoogleDriveFolderRequestInput = GoogleDriveFolderScopedInput & {
  body: SelectGoogleDriveFolderInput;
};
export type SelectGoogleDriveFolderResponse =
  SelectGoogleDriveFolderOperation["responses"]["200"]["content"]["application/json"];
export type StartYandexDiskOAuthRequestInput = WorkspaceScopedInput & { integrationId: string };
export type StartYandexDiskOAuthResponse =
  StartYandexDiskOAuthOperation["responses"]["201"]["content"]["application/json"];
export type CompleteYandexDiskOAuthRequestInput = { body: CompleteYandexDiskOAuthInput };
export type CompleteYandexDiskOAuthResponse =
  CompleteYandexDiskOAuthOperation["responses"]["201"]["content"]["application/json"];
export type SelectYandexDiskRootFolderRequestInput = WorkspaceScopedInput & {
  body: SelectYandexDiskRootFolderInput;
  integrationId: string;
};
export type SelectYandexDiskRootFolderResponse =
  SelectYandexDiskRootFolderOperation["responses"]["200"]["content"]["application/json"];
export type YandexDiskFolderScopedInput = WorkspaceScopedInput & {
  integrationId: string;
  targetId: string;
  targetType: "project" | "task";
};
export type GetYandexDiskFolderAssignmentRequestInput = YandexDiskFolderScopedInput;
export type GetYandexDiskFolderAssignmentResponse =
  GetYandexDiskFolderAssignmentOperation["responses"]["200"]["content"]["application/json"];
export type SelectYandexDiskFolderRequestInput = YandexDiskFolderScopedInput & {
  body: SelectYandexDiskFolderInput;
};
export type SelectYandexDiskFolderResponse =
  SelectYandexDiskFolderOperation["responses"]["200"]["content"]["application/json"];
export type CreateTelegramConnectTokenRequestInput = WorkspaceScopedInput & {
  integrationId: string;
};
export type CreateTelegramConnectTokenResponse =
  CreateTelegramConnectTokenOperation["responses"]["200"]["content"]["application/json"];
export type PreviewTelegramBrowserConnectRequestInput = {
  token: string;
  body: TelegramBrowserConnectAuthInput;
};
export type PreviewTelegramBrowserConnectResponse =
  PreviewTelegramBrowserConnectOperation["responses"]["200"]["content"]["application/json"];
export type CompleteTelegramBrowserConnectRequestInput = {
  token: string;
  body: CompleteTelegramBrowserConnectInput;
};
export type CompleteTelegramBrowserConnectResponse =
  CompleteTelegramBrowserConnectOperation["responses"]["200"]["content"]["application/json"];

export type TaskApiClient = {
  archiveProject(input: ArchiveProjectRequestInput): Promise<ArchiveProjectResponse>;
  setProjectParticipation(
    input: ProjectScopedInput,
    participating: boolean,
  ): Promise<ProjectDetail>;
  deleteProject(input: DeleteProjectRequestInput): Promise<DeleteProjectResponse>;
  archiveTask(input: ArchiveTaskRequestInput): Promise<TaskDetail>;
  addTaskSubtasks(input: AddTaskSubtasksRequestInput): Promise<TaskDetail[]>;
  createTaskComment(input: CreateTaskCommentRequestInput): Promise<TaskComment>;
  createTaskFileAttachment(input: CreateTaskFileAttachmentRequestInput): Promise<TaskAttachment>;
  createTaskLinkAttachment(input: CreateTaskLinkAttachmentRequestInput): Promise<TaskAttachment>;
  createTaskTelegramFileAttachment(
    input: CreateTaskTelegramFileAttachmentRequestInput,
  ): Promise<TaskAttachment>;
  uploadTaskFile(input: UploadTaskFileRequestInput): Promise<UploadTaskFileResponse>;
  createProject(input: CreateProjectRequestInput): Promise<ProjectDetail>;
  createTask(input: CreateTaskRequestInput): Promise<TaskDetail>;
  createTaskSkill(input: CreateTaskSkillRequestInput): Promise<CreateTaskSkillResponse>;
  createWorkspaceStatus(
    input: CreateWorkspaceStatusRequestInput,
  ): Promise<CreateWorkspaceStatusResponse>;
  createWorkspaceInvitation(
    input: CreateWorkspaceInvitationRequestInput,
  ): Promise<WorkspaceInvitation>;
  createSavedView(input: CreateSavedViewRequestInput): Promise<SavedView>;
  cloneTaskSkill(input: CloneTaskSkillRequestInput): Promise<CloneTaskSkillResponse>;
  getHealth(): Promise<HealthResponse>;
  getIssue(input: GetIssueRequestInput): Promise<TaskDetail>;
  getTask(input: TaskScopedInput): Promise<TaskDetail>;
  getTaskSkill(input: TaskSkillScopedInput): Promise<GetTaskSkillResponse>;
  getDashboardOverview(input: WorkspaceScopedInput): Promise<DashboardOverview>;
  getTelegramIdentityLinkStatus(): Promise<TelegramIdentityLinkStatus>;
  getWorkspace(input: WorkspaceScopedInput): Promise<WorkspaceDetail>;
  getInvitationPreview(input: InvitationTokenInput): Promise<InvitationPreview>;
  getProjectMatrix(input: GetProjectMatrixRequestInput): Promise<ProjectMatrix>;
  listPendingConfirmationRequests(
    input: WorkspaceScopedInput,
  ): Promise<ConfirmationRequestSummary[]>;
  confirmConfirmationRequest(
    input: ConfirmationRequestScopedInput,
  ): Promise<ConfirmationRequestDetail>;
  cancelConfirmationRequest(
    input: ConfirmationRequestScopedInput,
  ): Promise<ConfirmationRequestDetail>;
  listMyTasks(input: ListMyTasksRequestInput): Promise<MyTasksPage>;
  search(input: SearchRequestInput): Promise<SearchPage>;
  listTaskTable(input: ListTaskTableRequestInput): Promise<TaskTablePage>;
  listAgentRuns(input: WorkspaceScopedInput): Promise<AgentRunSummary[]>;
  getAgentRun(input: AgentRunScopedInput): Promise<AgentRunDetail>;
  listAgentChats(input: ListAgentChatsRequestInput): Promise<AgentChatSummary[]>;
  getAgentChat(input: AgentChatScopedInput): Promise<AgentChatDetail>;
  updateAgentChat(input: UpdateAgentChatRequestInput): Promise<AgentChatSummary>;
  deleteAgentChat(input: AgentChatScopedInput): Promise<AgentChatSummary>;
  listTaskAttachments(input: TaskScopedInput): Promise<TaskAttachment[]>;
  listTaskActivity(input: TaskScopedInput): Promise<TaskActivityEvent[]>;
  listNotifications(input: WorkspaceScopedInput): Promise<NotificationFeed>;
  markAllNotificationsRead(input: WorkspaceScopedInput): Promise<NotificationFeed>;
  getTaskSubscription(input: TaskScopedInput): Promise<TaskSubscription>;
  subscribeToTask(input: TaskScopedInput): Promise<TaskSubscription>;
  unsubscribeFromTask(input: TaskScopedInput): Promise<TaskSubscription>;
  listTaskComments(input: TaskScopedInput): Promise<TaskComment[]>;
  listProjects(input: WorkspaceScopedInput & { includeLeft?: boolean }): Promise<ProjectSummary[]>;
  listSavedViews(input: WorkspaceScopedInput): Promise<SavedView[]>;
  listStatuses(input: ProjectScopedInput): Promise<WorkspaceStatus[]>;
  listWorkspaceMembers(input: WorkspaceScopedInput): Promise<WorkspaceMember[]>;
  listWorkspaceInvitations(input: WorkspaceScopedInput): Promise<WorkspaceInvitation[]>;
  listWorkspaceIntegrations(input: WorkspaceScopedInput): Promise<IntegrationCatalogItem[]>;
  installWorkspaceIntegration(
    input: InstallWorkspaceIntegrationRequestInput,
  ): Promise<InstallWorkspaceIntegrationResponse>;
  uninstallWorkspaceIntegration(
    input: UninstallWorkspaceIntegrationRequestInput,
  ): Promise<UninstallWorkspaceIntegrationResponse>;
  updateTelegramConnectionSettings(
    input: UpdateTelegramConnectionSettingsRequestInput,
  ): Promise<UpdateTelegramConnectionSettingsResponse>;
  startGoogleDriveOAuth(
    input: StartGoogleDriveOAuthRequestInput,
  ): Promise<StartGoogleDriveOAuthResponse>;
  completeGoogleDriveOAuth(
    input: CompleteGoogleDriveOAuthRequestInput,
  ): Promise<CompleteGoogleDriveOAuthResponse>;
  createGoogleDrivePickerSession(
    input: CreateGoogleDrivePickerSessionRequestInput,
  ): Promise<CreateGoogleDrivePickerSessionResponse>;
  selectGoogleDriveRootFolder(
    input: SelectGoogleDriveRootFolderRequestInput,
  ): Promise<SelectGoogleDriveRootFolderResponse>;
  getGoogleDriveFolderAssignment(
    input: GetGoogleDriveFolderAssignmentRequestInput,
  ): Promise<GetGoogleDriveFolderAssignmentResponse>;
  selectGoogleDriveFolder(
    input: SelectGoogleDriveFolderRequestInput,
  ): Promise<SelectGoogleDriveFolderResponse>;
  startYandexDiskOAuth(
    input: StartYandexDiskOAuthRequestInput,
  ): Promise<StartYandexDiskOAuthResponse>;
  completeYandexDiskOAuth(
    input: CompleteYandexDiskOAuthRequestInput,
  ): Promise<CompleteYandexDiskOAuthResponse>;
  selectYandexDiskRootFolder(
    input: SelectYandexDiskRootFolderRequestInput,
  ): Promise<SelectYandexDiskRootFolderResponse>;
  getYandexDiskFolderAssignment(
    input: GetYandexDiskFolderAssignmentRequestInput,
  ): Promise<GetYandexDiskFolderAssignmentResponse>;
  selectYandexDiskFolder(
    input: SelectYandexDiskFolderRequestInput,
  ): Promise<SelectYandexDiskFolderResponse>;
  createTelegramConnectToken(
    input: CreateTelegramConnectTokenRequestInput,
  ): Promise<CreateTelegramConnectTokenResponse>;
  previewTelegramBrowserConnect(
    input: PreviewTelegramBrowserConnectRequestInput,
  ): Promise<PreviewTelegramBrowserConnectResponse>;
  completeTelegramBrowserConnect(
    input: CompleteTelegramBrowserConnectRequestInput,
  ): Promise<CompleteTelegramBrowserConnectResponse>;
  removeWorkspaceMember(input: WorkspaceMemberScopedInput): Promise<RemoveWorkspaceMemberResponse>;
  listTaskSkills(input: WorkspaceScopedInput): Promise<TaskSkillSummary[]>;
  listTasks(input: ProjectScopedInput): Promise<TaskSummary[]>;
  listWorkspaces(): Promise<WorkspaceSummary[]>;
  createWorkspace(input: CreateWorkspaceRequestInput): Promise<CreateWorkspaceResponse>;
  deleteWorkspace(input: WorkspaceScopedInput): Promise<DeleteWorkspaceResponse>;
  acceptInvitation(input: InvitationTokenInput): Promise<AcceptInvitationResult>;
  revokeWorkspaceInvitation(input: WorkspaceInvitationScopedInput): Promise<WorkspaceInvitation>;
  deleteWorkspaceStatus(input: WorkspaceStatusScopedInput): Promise<WorkspaceStatus>;
  reorderWorkspaceStatuses(
    input: ReorderWorkspaceStatusesRequestInput,
  ): Promise<ReorderWorkspaceStatusesResponse>;
  linkTelegramMiniAppIdentity(
    input: LinkTelegramMiniAppIdentityRequestInput,
  ): Promise<LinkedTelegramIdentity>;
  archiveTaskSkill(input: TaskSkillScopedInput): Promise<ArchiveTaskSkillResponse>;
  updateTaskSkillMetadata(
    input: UpdateTaskSkillMetadataRequestInput,
  ): Promise<UpdateTaskSkillMetadataResponse>;
  updateTaskSkillDefinition(
    input: UpdateTaskSkillDefinitionRequestInput,
  ): Promise<UpdateTaskSkillDefinitionResponse>;
  previewTaskSkillApply(
    input: PreviewTaskSkillApplyRequestInput,
  ): Promise<PreviewTaskSkillApplyResponse>;
  applyTaskSkill(input: ApplyTaskSkillRequestInput): Promise<ApplyTaskSkillResponse>;
  updateProject(input: UpdateProjectRequestInput): Promise<UpdateProjectResponse>;
  updateTask(input: UpdateTaskRequestInput): Promise<UpdateTaskResponse>;
  updateTaskAssignee(input: UpdateTaskAssigneeRequestInput): Promise<TaskDetail>;
  updateTaskDueDate(input: UpdateTaskDueDateRequestInput): Promise<TaskDetail>;
  updateTaskStatus(input: UpdateTaskStatusRequestInput): Promise<TaskDetail>;
  updateWorkspaceMemberRole(
    input: UpdateWorkspaceMemberRoleRequestInput,
  ): Promise<UpdateWorkspaceMemberRoleResponse>;
  updateWorkspace(input: UpdateWorkspaceRequestInput): Promise<UpdateWorkspaceResponse>;
  updateWorkspaceStatus(
    input: UpdateWorkspaceStatusRequestInput,
  ): Promise<UpdateWorkspaceStatusResponse>;
  updateSavedView(input: UpdateSavedViewRequestInput): Promise<SavedView>;
  setDefaultSavedView(input: SavedViewScopedInput): Promise<SavedView>;
  deleteSavedView(input: SavedViewScopedInput): Promise<SavedView>;
  moveTask(input: MoveTaskRequestInput): Promise<TaskDetail>;
  bulkUpdateTasks(input: BulkUpdateTasksRequestInput): Promise<TaskDetail[]>;
};

type JsonObject = Record<string, unknown>;

type ResponseParser<TResponse> = {
  isValid(value: unknown): value is TResponse;
  label: string;
};

export class TaskApiClientError extends Error {
  readonly responseBody: string | null;
  readonly status: number | null;

  constructor(
    message: string,
    options: { responseBody?: string | null; status?: number | null } = {},
  ) {
    super(message);
    this.name = "TaskApiClientError";
    this.responseBody = options.responseBody ?? null;
    this.status = options.status ?? null;
  }
}

export function createTaskApiClient(options: TaskApiClientOptions): TaskApiClient {
  const baseUrl = normalizeBaseUrl(options.baseUrl);

  return {
    archiveProject: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}`,
        projectDetailParser,
        {
          method: "DELETE",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    setProjectParticipation: (input, participating) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/participation`,
        projectDetailParser,
        {
          method: participating ? "PUT" : "DELETE",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    deleteProject: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/permanent`,
        projectDetailParser,
        {
          method: "DELETE",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    archiveTask: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/tasks/${encodePathSegment(input.taskId)}`,
        taskDetailParser,
        {
          method: "DELETE",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    addTaskSubtasks: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/subtasks`, taskDetailArrayParser, {
        body: input.body,
        method: "POST",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    createProject: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects`,
        projectDetailParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    createSavedView: (input) =>
      request(options.fetch, baseUrl, savedViewsPath(input), savedViewParser, {
        body: input.body,
        method: "POST",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    updateSavedView: (input) =>
      request(options.fetch, baseUrl, savedViewPath(input), savedViewParser, {
        body: input.body,
        method: "PATCH",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    setDefaultSavedView: (input) =>
      request(options.fetch, baseUrl, `${savedViewPath(input)}/default`, savedViewParser, {
        method: "PUT",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    deleteSavedView: (input) =>
      request(options.fetch, baseUrl, savedViewPath(input), savedViewParser, {
        method: "DELETE",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    updateProject: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}`,
        projectDetailParser,
        {
          body: input.body,
          method: "PATCH",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    createTask: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/tasks`,
        taskDetailParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    createTaskComment: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/comments`, taskCommentParser, {
        body: input.body,
        method: "POST",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    createTaskFileAttachment: (input) =>
      request(
        options.fetch,
        baseUrl,
        `${taskPath(input)}/attachments/files`,
        taskAttachmentParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    createTaskLinkAttachment: (input) =>
      request(
        options.fetch,
        baseUrl,
        `${taskPath(input)}/attachments/links`,
        taskAttachmentParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    createTaskTelegramFileAttachment: (input) =>
      request(
        options.fetch,
        baseUrl,
        `${taskPath(input)}/attachments/telegram-files`,
        taskAttachmentParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    uploadTaskFile: (input) =>
      binaryRequest(
        options.fetch,
        baseUrl,
        `${taskPath(input)}/attachments/uploads`,
        taskAttachmentParser,
        {
          bytes: input.bytes,
          fileName: input.fileName,
          mimeType: input.mimeType,
          trustedUserId: options.trustedUserId,
        },
      ),
    updateTask: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/tasks/${encodePathSegment(input.taskId)}`,
        taskDetailParser,
        {
          body: input.body,
          method: "PATCH",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    moveTask: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/move`, taskDetailParser, {
        body: input.body,
        method: "PATCH",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    updateTaskStatus: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/status`, taskDetailParser, {
        body: input.body,
        method: "PATCH",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    updateTaskAssignee: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/assignee`, taskDetailParser, {
        body: input.body,
        method: "PATCH",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    updateTaskDueDate: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/due-date`, taskDetailParser, {
        body: input.body,
        method: "PATCH",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    bulkUpdateTasks: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/tasks/bulk`,
        taskDetailArrayParser,
        {
          body: input.body,
          method: "PATCH",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    linkTelegramMiniAppIdentity: (input) =>
      request(
        options.fetch,
        baseUrl,
        "/telegram/mini-app/identity/link",
        linkedTelegramIdentityParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    getHealth: () =>
      request(options.fetch, baseUrl, "/health", healthResponseParser, {
        method: "GET",
        requiresTrustedUserId: false,
        trustedUserId: null,
      }),
    getInvitationPreview: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/invitations/${encodePathSegment(input.token)}`,
        invitationPreviewParser,
        { method: "GET", requiresTrustedUserId: false, trustedUserId: null },
      ),
    acceptInvitation: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/invitations/${encodePathSegment(input.token)}/accept`,
        acceptInvitationResultParser,
        {
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    getDashboardOverview: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/dashboard`,
        dashboardOverviewParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    listNotifications: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/notifications`,
        notificationFeedParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    markAllNotificationsRead: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/notifications/read`,
        notificationFeedParser,
        { method: "POST", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    getTaskSubscription: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/subscription`, taskSubscriptionParser, {
        method: "GET",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    subscribeToTask: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/subscription`, taskSubscriptionParser, {
        method: "PUT",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    unsubscribeFromTask: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/subscription`, taskSubscriptionParser, {
        method: "DELETE",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    getTelegramIdentityLinkStatus: () =>
      request(
        options.fetch,
        baseUrl,
        "/telegram/mini-app/identity/link-status",
        telegramIdentityLinkStatusParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    getWorkspace: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}`,
        workspaceDetailParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    createWorkspace: (input) =>
      request(options.fetch, baseUrl, "/workspaces", workspaceDetailParser, {
        body: input.body,
        method: "POST",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    deleteWorkspace: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}`,
        workspaceSummaryParser,
        {
          method: "DELETE",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    updateWorkspace: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}`,
        workspaceDetailParser,
        {
          body: input.body,
          method: "PATCH",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    listMyTasks: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/my-tasks${toMyTasksQuery(input)}`,
        myTasksPageParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    search: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/search${toSearchQuery(input)}`,
        searchPageParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    listTaskTable: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/tasks/table${toTaskTableQuery(input)}`,
        taskTablePageParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    listPendingConfirmationRequests: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/confirmations`,
        confirmationRequestSummaryArrayParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    confirmConfirmationRequest: (input) =>
      request(
        options.fetch,
        baseUrl,
        `${confirmationRequestPath(input)}/confirm`,
        confirmationRequestDetailParser,
        { method: "PATCH", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    cancelConfirmationRequest: (input) =>
      request(
        options.fetch,
        baseUrl,
        `${confirmationRequestPath(input)}/cancel`,
        confirmationRequestDetailParser,
        { method: "PATCH", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    listAgentRuns: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/agent/runs`,
        agentRunSummaryArrayParser,
        {
          method: "GET",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    getAgentRun: (input) =>
      request(options.fetch, baseUrl, `${agentRunPath(input)}`, agentRunDetailParser, {
        method: "GET",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    listAgentChats: (input) =>
      request(
        options.fetch,
        baseUrl,
        `${agentChatsPath(input)}${input.query === undefined ? "" : `?query=${encodeURIComponent(input.query)}`}`,
        agentChatSummaryArrayParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    getAgentChat: (input) =>
      request(options.fetch, baseUrl, agentChatPath(input), agentChatDetailParser, {
        method: "GET",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    updateAgentChat: (input) =>
      request(options.fetch, baseUrl, agentChatPath(input), agentChatSummaryParser, {
        body: input.body,
        method: "PATCH",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    deleteAgentChat: (input) =>
      request(options.fetch, baseUrl, agentChatPath(input), agentChatSummaryParser, {
        method: "DELETE",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    listProjects: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects${input.includeLeft === true ? "?includeLeft=true" : ""}`,
        projectSummaryArrayParser,
        {
          method: "GET",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    listSavedViews: (input) =>
      request(options.fetch, baseUrl, savedViewsPath(input), savedViewArrayParser, {
        method: "GET",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    getProjectMatrix: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/matrix`,
        projectMatrixParser,
        {
          method: "GET",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    listStatuses: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/statuses`,
        workspaceStatusArrayParser,
        {
          method: "GET",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    createWorkspaceStatus: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/statuses`,
        workspaceStatusParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    updateWorkspaceStatus: (input) =>
      request(options.fetch, baseUrl, workspaceStatusPath(input), workspaceStatusParser, {
        body: input.body,
        method: "PATCH",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    deleteWorkspaceStatus: (input) =>
      request(options.fetch, baseUrl, workspaceStatusPath(input), workspaceStatusParser, {
        method: "DELETE",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    reorderWorkspaceStatuses: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/statuses/reorder`,
        workspaceStatusArrayParser,
        {
          body: input.body,
          method: "PATCH",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    listWorkspaceMembers: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/members`,
        workspaceMemberArrayParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    listWorkspaceInvitations: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/invitations`,
        workspaceInvitationArrayParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    listWorkspaceIntegrations: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/integrations`,
        integrationCatalogItemArrayParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    installWorkspaceIntegration: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.pluginKey)}/install`,
        workspaceIntegrationParser,
        { method: "POST", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    uninstallWorkspaceIntegration: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.integrationId)}`,
        workspaceIntegrationParser,
        { method: "DELETE", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    updateTelegramConnectionSettings: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.integrationId)}/telegram/chats/${encodePathSegment(input.connectionId)}/settings`,
        workspaceIntegrationConnectionParser,
        {
          body: input.body,
          method: "PATCH",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    startGoogleDriveOAuth: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.integrationId)}/connect`,
        googleDriveAuthorizationStartParser,
        { method: "POST", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    completeGoogleDriveOAuth: (input) =>
      request(
        options.fetch,
        baseUrl,
        "/integrations/oauth/google-drive/callback",
        googleDriveOAuthCompletionParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    createGoogleDrivePickerSession: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.integrationId)}/google-drive/picker-session`,
        googleDrivePickerSessionParser,
        { method: "POST", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    selectGoogleDriveRootFolder: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.integrationId)}/google-drive/root-folder`,
        googleDriveRootFolderParser,
        {
          body: input.body,
          method: "PUT",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    getGoogleDriveFolderAssignment: (input) =>
      request(
        options.fetch,
        baseUrl,
        googleDriveFolderPath(input),
        googleDriveFolderAssignmentResponseParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    selectGoogleDriveFolder: (input) =>
      request(
        options.fetch,
        baseUrl,
        googleDriveFolderPath(input),
        googleDriveFolderAssignmentParser,
        {
          body: input.body,
          method: "PUT",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    startYandexDiskOAuth: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.integrationId)}/yandex-disk/connect`,
        yandexDiskAuthorizationStartParser,
        { method: "POST", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    completeYandexDiskOAuth: (input) =>
      request(
        options.fetch,
        baseUrl,
        "/integrations/oauth/yandex-disk/callback",
        yandexDiskOAuthCompletionParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    selectYandexDiskRootFolder: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.integrationId)}/yandex-disk/root-folder`,
        yandexDiskRootFolderParser,
        {
          body: input.body,
          method: "PUT",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    getYandexDiskFolderAssignment: (input) =>
      request(
        options.fetch,
        baseUrl,
        yandexDiskFolderPath(input),
        yandexDiskFolderAssignmentResponseParser,
        { method: "GET", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    selectYandexDiskFolder: (input) =>
      request(
        options.fetch,
        baseUrl,
        yandexDiskFolderPath(input),
        yandexDiskFolderAssignmentParser,
        {
          body: input.body,
          method: "PUT",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    createTelegramConnectToken: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.integrationId)}/telegram/connect-token`,
        telegramConnectTokenParser,
        { method: "POST", requiresTrustedUserId: true, trustedUserId: options.trustedUserId },
      ),
    previewTelegramBrowserConnect: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/integrations/telegram/browser-connect/${encodePathSegment(input.token)}/preview`,
        telegramBrowserConnectPreviewParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    completeTelegramBrowserConnect: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/integrations/telegram/browser-connect/${encodePathSegment(input.token)}/complete`,
        telegramBrowserConnectResultParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    createWorkspaceInvitation: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/invitations`,
        workspaceInvitationParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    revokeWorkspaceInvitation: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/invitations/${encodePathSegment(input.invitationId)}`,
        workspaceInvitationParser,
        {
          method: "DELETE",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    updateWorkspaceMemberRole: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/members/${encodePathSegment(input.memberId)}/role`,
        workspaceMemberParser,
        {
          body: input.body,
          method: "PATCH",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    removeWorkspaceMember: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/members/${encodePathSegment(input.memberId)}`,
        workspaceMemberParser,
        {
          method: "DELETE",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    listTaskSkills: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/task-skills`,
        taskSkillSummaryArrayParser,
        {
          method: "GET",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    createTaskSkill: (input) =>
      request(options.fetch, baseUrl, taskSkillsPath(input), taskSkillDetailParser, {
        body: input.body,
        method: "POST",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    cloneTaskSkill: (input) =>
      request(options.fetch, baseUrl, `${taskSkillPath(input)}/clone`, taskSkillDetailParser, {
        body: input.body,
        method: "POST",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    getTaskSkill: (input) =>
      request(options.fetch, baseUrl, taskSkillPath(input), taskSkillDetailParser, {
        method: "GET",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    archiveTaskSkill: (input) =>
      request(options.fetch, baseUrl, taskSkillPath(input), taskSkillDetailParser, {
        method: "DELETE",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    updateTaskSkillMetadata: (input) =>
      request(options.fetch, baseUrl, taskSkillPath(input), taskSkillDetailParser, {
        body: input.body,
        method: "PATCH",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    updateTaskSkillDefinition: (input) =>
      request(options.fetch, baseUrl, `${taskSkillPath(input)}/definition`, taskSkillDetailParser, {
        body: input.body,
        method: "PATCH",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    previewTaskSkillApply: (input) =>
      request(
        options.fetch,
        baseUrl,
        `${taskSkillPath(input)}/preview-apply`,
        taskSkillApplyPreviewParser,
        {
          body: input.body,
          method: "POST",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    applyTaskSkill: (input) =>
      request(options.fetch, baseUrl, `${taskSkillPath(input)}/apply`, taskSkillApplyResultParser, {
        body: input.body,
        method: "POST",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    listTasks: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/tasks`,
        taskSummaryArrayParser,
        {
          method: "GET",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    listTaskAttachments: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/attachments`, taskAttachmentArrayParser, {
        method: "GET",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    listTaskActivity: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/activity`, taskActivityEventArrayParser, {
        method: "GET",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    listTaskComments: (input) =>
      request(options.fetch, baseUrl, `${taskPath(input)}/comments`, taskCommentArrayParser, {
        method: "GET",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    getTask: (input) =>
      request(options.fetch, baseUrl, taskPath(input), taskDetailParser, {
        method: "GET",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
    getIssue: (input) =>
      request(
        options.fetch,
        baseUrl,
        `/workspaces/${encodeURIComponent(input.workspaceId)}/issues/${encodeURIComponent(input.identifier)}`,
        taskDetailParser,
        {
          method: "GET",
          requiresTrustedUserId: true,
          trustedUserId: options.trustedUserId,
        },
      ),
    listWorkspaces: () =>
      request(options.fetch, baseUrl, "/workspaces", workspaceSummaryArrayParser, {
        method: "GET",
        requiresTrustedUserId: true,
        trustedUserId: options.trustedUserId,
      }),
  };
}

type RequestOptions = {
  body?: unknown;
  method: TaskApiRequestInit["method"];
  requiresTrustedUserId: boolean;
  trustedUserId: string | null | undefined;
};

async function request<TResponse>(
  fetcher: TaskApiFetch,
  baseUrl: string,
  path: string,
  parser: ResponseParser<TResponse>,
  options: RequestOptions,
): Promise<TResponse> {
  const headers: TaskApiRequestHeaders = {
    accept: "application/json",
  };

  if (options.requiresTrustedUserId) {
    headers["x-task-user-id"] = readTrustedUserId(options.trustedUserId);
  }

  const init: TaskApiRequestInit = {
    headers,
    method: options.method,
  };

  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
    init.body = JSON.stringify(options.body);
  }

  const response = await fetcher(`${baseUrl}${path}`, init);

  if (!response.ok) {
    const body = await readErrorBody(response);
    throw new TaskApiClientError(`Task API request failed with status ${response.status}.`, {
      responseBody: body,
      status: response.status,
    });
  }

  const body = await response.json();

  if (!parser.isValid(body)) {
    throw new TaskApiClientError(`Task API returned malformed ${parser.label}.`, {
      status: response.status,
    });
  }

  return body;
}

type BinaryRequestOptions = {
  bytes: ArrayBuffer;
  fileName: string;
  mimeType: string;
  trustedUserId: string | null | undefined;
};

async function binaryRequest<TResponse>(
  fetcher: TaskApiFetch,
  baseUrl: string,
  path: string,
  parser: ResponseParser<TResponse>,
  options: BinaryRequestOptions,
): Promise<TResponse> {
  const response = await fetcher(`${baseUrl}${path}`, {
    body: options.bytes,
    headers: {
      accept: "application/json",
      "content-type": "application/octet-stream",
      "x-task-file-mime-type": options.mimeType,
      "x-task-file-name": encodeURIComponent(options.fileName),
      "x-task-user-id": readTrustedUserId(options.trustedUserId),
    },
    method: "POST",
  });
  if (!response.ok) {
    const body = await readErrorBody(response);
    throw new TaskApiClientError(`Task API request failed with status ${response.status}.`, {
      responseBody: body,
      status: response.status,
    });
  }
  const body = await response.json();
  if (!parser.isValid(body)) {
    throw new TaskApiClientError(`Task API returned malformed ${parser.label}.`, {
      status: response.status,
    });
  }
  return body;
}

function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim();

  if (trimmed.length === 0) {
    throw new TaskApiClientError("Task API baseUrl must not be empty.");
  }

  return trimmed.replace(/\/+$/, "");
}

function readTrustedUserId(value: string | null | undefined): string {
  const trustedUserId = value?.trim();

  if (trustedUserId === undefined || trustedUserId.length === 0) {
    throw new TaskApiClientError("Task API trustedUserId is required for workspace requests.");
  }

  return trustedUserId;
}

async function readErrorBody(response: TaskApiResponse): Promise<string | null> {
  try {
    const body = await response.text();
    return body.length === 0 ? null : body;
  } catch {
    return null;
  }
}

function encodePathSegment(value: string): string {
  return encodeURIComponent(value);
}

function taskPath(input: TaskScopedInput): string {
  return `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/tasks/${encodePathSegment(input.taskId)}`;
}
function googleDriveFolderPath(input: GoogleDriveFolderScopedInput): string {
  return `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.integrationId)}/google-drive/folders/${encodePathSegment(input.targetType)}/${encodePathSegment(input.targetId)}`;
}
function yandexDiskFolderPath(input: YandexDiskFolderScopedInput): string {
  return `/workspaces/${encodePathSegment(input.workspaceId)}/integrations/${encodePathSegment(input.integrationId)}/yandex-disk/folders/${encodePathSegment(input.targetType)}/${encodePathSegment(input.targetId)}`;
}
function taskSkillsPath(input: WorkspaceScopedInput): string {
  return `/workspaces/${encodePathSegment(input.workspaceId)}/task-skills`;
}
function savedViewsPath(input: WorkspaceScopedInput): string {
  return `/workspaces/${encodePathSegment(input.workspaceId)}/views`;
}
function savedViewPath(input: SavedViewScopedInput): string {
  return `${savedViewsPath(input)}/${encodePathSegment(input.viewId)}`;
}
function taskSkillPath(input: TaskSkillScopedInput): string {
  return `${taskSkillsPath(input)}/${encodePathSegment(input.taskSkillId)}`;
}
function toMyTasksQuery(input: ListMyTasksRequestInput): string {
  const parameters = new URLSearchParams();
  if (input.queue !== undefined) parameters.set("queue", input.queue);
  if (input.projectId !== undefined) parameters.set("projectId", input.projectId);
  if (input.statusId !== undefined) parameters.set("statusId", input.statusId);
  if (input.page !== undefined) parameters.set("page", String(input.page));
  if (input.pageSize !== undefined) parameters.set("pageSize", String(input.pageSize));
  const text = parameters.toString();
  return text.length === 0 ? "" : `?${text}`;
}
function toSearchQuery(input: SearchRequestInput): string {
  const parameters = new URLSearchParams();
  parameters.set("query", input.query);
  if (input.page !== undefined) parameters.set("page", String(input.page));
  if (input.pageSize !== undefined) parameters.set("pageSize", String(input.pageSize));
  return `?${parameters.toString()}`;
}
function toTaskTableQuery(input: ListTaskTableRequestInput): string {
  const parameters = new URLSearchParams();
  if (input.search !== undefined) parameters.set("search", input.search);
  if (input.statusId !== undefined) parameters.set("statusId", input.statusId);
  if (input.statusFilter !== undefined) parameters.set("statusFilter", input.statusFilter);
  if (input.assigneeUserId !== undefined) parameters.set("assigneeUserId", input.assigneeUserId);
  if (input.assigneeFilter !== undefined) parameters.set("assigneeFilter", input.assigneeFilter);
  if (input.dueFrom !== undefined) parameters.set("dueFrom", input.dueFrom);
  if (input.dueTo !== undefined) parameters.set("dueTo", input.dueTo);
  if (input.sortBy !== undefined) parameters.set("sortBy", input.sortBy);
  if (input.sortDirection !== undefined) parameters.set("sortDirection", input.sortDirection);
  if (input.page !== undefined) parameters.set("page", String(input.page));
  if (input.pageSize !== undefined) parameters.set("pageSize", String(input.pageSize));
  const text = parameters.toString();
  return text.length === 0 ? "" : `?${text}`;
}
function confirmationRequestPath(input: ConfirmationRequestScopedInput): string {
  return `/workspaces/${encodePathSegment(input.workspaceId)}/confirmations/${encodePathSegment(input.confirmationRequestId)}`;
}

function workspaceStatusPath(input: WorkspaceStatusScopedInput): string {
  return `/workspaces/${encodePathSegment(input.workspaceId)}/projects/${encodePathSegment(input.projectId)}/statuses/${encodePathSegment(input.statusId)}`;
}

function agentRunPath(input: AgentRunScopedInput): string {
  return `/workspaces/${encodePathSegment(input.workspaceId)}/agent/runs/${encodePathSegment(input.agentRunId)}`;
}

function agentChatsPath(input: WorkspaceScopedInput): string {
  return `/workspaces/${encodePathSegment(input.workspaceId)}/agent/chats`;
}

function agentChatPath(input: AgentChatScopedInput): string {
  return `${agentChatsPath(input)}/${encodePathSegment(input.chatId)}`;
}

const healthResponseParser: ResponseParser<HealthResponse> = {
  isValid: isHealthResponse,
  label: "health response",
};
const workspaceDetailParser: ResponseParser<WorkspaceDetail> = {
  isValid: isWorkspaceDetail,
  label: "workspace detail",
};
const workspaceMemberArrayParser: ResponseParser<WorkspaceMember[]> = {
  isValid: (value): value is WorkspaceMember[] => isArrayOf(value, isWorkspaceMember),
  label: "workspace member list",
};
const workspaceMemberParser: ResponseParser<WorkspaceMember> = {
  isValid: isWorkspaceMember,
  label: "workspace member",
};
const workspaceInvitationParser: ResponseParser<WorkspaceInvitation> = {
  isValid: isWorkspaceInvitation,
  label: "workspace invitation",
};
const workspaceInvitationArrayParser: ResponseParser<WorkspaceInvitation[]> = {
  isValid: (value): value is WorkspaceInvitation[] => isArrayOf(value, isWorkspaceInvitation),
  label: "workspace invitation list",
};
const workspaceIntegrationParser: ResponseParser<WorkspaceIntegration> = {
  isValid: isWorkspaceIntegration,
  label: "workspace integration",
};
const workspaceIntegrationConnectionParser: ResponseParser<WorkspaceIntegrationConnection> = {
  isValid: isWorkspaceIntegrationConnection,
  label: "workspace integration connection",
};
const integrationCatalogItemArrayParser: ResponseParser<IntegrationCatalogItem[]> = {
  isValid: (value): value is IntegrationCatalogItem[] => isArrayOf(value, isIntegrationCatalogItem),
  label: "workspace integration catalog",
};
const googleDriveAuthorizationStartParser: ResponseParser<GoogleDriveAuthorizationStart> = {
  isValid: isGoogleDriveAuthorizationStart,
  label: "Google Drive authorization start",
};
const googleDriveOAuthCompletionParser: ResponseParser<GoogleDriveOAuthCompletion> = {
  isValid: isGoogleDriveOAuthCompletion,
  label: "Google Drive OAuth completion",
};
const googleDrivePickerSessionParser: ResponseParser<GoogleDrivePickerSession> = {
  isValid: isGoogleDrivePickerSession,
  label: "Google Drive Picker session",
};
const googleDriveRootFolderParser: ResponseParser<GoogleDriveRootFolder> = {
  isValid: isGoogleDriveRootFolder,
  label: "Google Drive root folder",
};
const googleDriveFolderAssignmentParser: ResponseParser<GoogleDriveFolderAssignment> = {
  isValid: isGoogleDriveFolderAssignment,
  label: "Google Drive folder assignment",
};
const googleDriveFolderAssignmentResponseParser: ResponseParser<GoogleDriveFolderAssignmentResponse> =
  {
    isValid: isGoogleDriveFolderAssignmentResponse,
    label: "Google Drive folder assignment response",
  };
const yandexDiskAuthorizationStartParser: ResponseParser<YandexDiskAuthorizationStart> = {
  isValid: isYandexDiskAuthorizationStart,
  label: "Yandex Disk authorization start",
};
const yandexDiskOAuthCompletionParser: ResponseParser<YandexDiskOAuthCompletion> = {
  isValid: isYandexDiskOAuthCompletion,
  label: "Yandex Disk OAuth completion",
};
const yandexDiskRootFolderParser: ResponseParser<YandexDiskRootFolder> = {
  isValid: isYandexDiskRootFolder,
  label: "Yandex Disk root folder",
};
const yandexDiskFolderAssignmentParser: ResponseParser<YandexDiskFolderAssignment> = {
  isValid: isYandexDiskFolderAssignment,
  label: "Yandex Disk folder assignment",
};
const yandexDiskFolderAssignmentResponseParser: ResponseParser<YandexDiskFolderAssignmentResponse> =
  {
    isValid: isYandexDiskFolderAssignmentResponse,
    label: "Yandex Disk folder assignment response",
  };
const telegramConnectTokenParser: ResponseParser<TelegramConnectToken> = {
  isValid: isTelegramConnectToken,
  label: "Telegram connect token",
};
const telegramBrowserConnectPreviewParser: ResponseParser<TelegramBrowserConnectPreview> = {
  isValid: isTelegramBrowserConnectPreview,
  label: "Telegram browser connect preview",
};
const telegramBrowserConnectResultParser: ResponseParser<TelegramBrowserConnectResult> = {
  isValid: isTelegramBrowserConnectResult,
  label: "Telegram browser connect result",
};
const invitationPreviewParser: ResponseParser<InvitationPreview> = {
  isValid: isInvitationPreview,
  label: "invitation preview",
};
const acceptInvitationResultParser: ResponseParser<AcceptInvitationResult> = {
  isValid: isAcceptInvitationResult,
  label: "accepted invitation",
};
const workspaceStatusParser: ResponseParser<WorkspaceStatus> = {
  isValid: isWorkspaceStatus,
  label: "workspace status",
};
const telegramIdentityLinkStatusParser: ResponseParser<TelegramIdentityLinkStatus> = {
  isValid: isTelegramIdentityLinkStatus,
  label: "Telegram identity link status",
};
const linkedTelegramIdentityParser: ResponseParser<LinkedTelegramIdentity> = {
  isValid: isLinkedTelegramIdentity,
  label: "linked Telegram identity",
};
const dashboardOverviewParser: ResponseParser<DashboardOverview> = {
  isValid: isDashboardOverview,
  label: "dashboard overview",
};
const myTasksPageParser: ResponseParser<MyTasksPage> = {
  isValid: isMyTasksPage,
  label: "my tasks page",
};
const searchPageParser: ResponseParser<SearchPage> = {
  isValid: isSearchPage,
  label: "search page",
};
const taskTablePageParser: ResponseParser<TaskTablePage> = {
  isValid: isTaskTablePage,
  label: "task table page",
};
const confirmationRequestSummaryArrayParser: ResponseParser<ConfirmationRequestSummary[]> = {
  isValid: (value): value is ConfirmationRequestSummary[] =>
    isArrayOf(value, isConfirmationRequest),
  label: "confirmation request list",
};
const confirmationRequestDetailParser: ResponseParser<ConfirmationRequestDetail> = {
  isValid: isConfirmationRequest,
  label: "confirmation request",
};

const agentRunSummaryArrayParser: ResponseParser<AgentRunSummary[]> = {
  isValid: (value): value is AgentRunSummary[] => isArrayOf(value, isAgentRunSummary),
  label: "agent run summary list",
};
const agentRunDetailParser: ResponseParser<AgentRunDetail> = {
  isValid: isAgentRunDetail,
  label: "agent run detail",
};
const agentChatSummaryParser: ResponseParser<AgentChatSummary> = {
  isValid: isAgentChatSummary,
  label: "agent chat summary",
};
const agentChatSummaryArrayParser: ResponseParser<AgentChatSummary[]> = {
  isValid: (value): value is AgentChatSummary[] => isArrayOf(value, isAgentChatSummary),
  label: "agent chat list",
};
const agentChatDetailParser: ResponseParser<AgentChatDetail> = {
  isValid: isAgentChatDetail,
  label: "agent chat detail",
};

const projectSummaryArrayParser: ResponseParser<ProjectSummary[]> = {
  isValid: (value): value is ProjectSummary[] => isArrayOf(value, isProjectSummary),
  label: "project summary list",
};

const projectDetailParser: ResponseParser<ProjectDetail> = {
  isValid: isProjectDetail,
  label: "project detail",
};
const savedViewParser: ResponseParser<SavedView> = {
  isValid: isSavedView,
  label: "saved view",
};
const savedViewArrayParser: ResponseParser<SavedView[]> = {
  isValid: (value): value is SavedView[] => isArrayOf(value, isSavedView),
  label: "saved view list",
};
const projectMatrixParser: ResponseParser<ProjectMatrix> = {
  isValid: isProjectMatrix,
  label: "project matrix",
};

const taskSummaryArrayParser: ResponseParser<TaskSummary[]> = {
  isValid: (value): value is TaskSummary[] => isArrayOf(value, isTaskSummary),
  label: "task summary list",
};

const taskDetailArrayParser: ResponseParser<TaskDetail[]> = {
  isValid: (value: unknown): value is TaskDetail[] => isArrayOf(value, isTaskDetail),
  label: "task detail array",
};

const taskDetailParser: ResponseParser<TaskDetail> = {
  isValid: isTaskDetail,
  label: "task detail",
};

const taskAttachmentArrayParser: ResponseParser<TaskAttachment[]> = {
  isValid: (value): value is TaskAttachment[] => isArrayOf(value, isTaskAttachment),
  label: "task attachment list",
};

const taskActivityEventArrayParser: ResponseParser<TaskActivityEvent[]> = {
  isValid: (value: unknown): value is TaskActivityEvent[] => isArrayOf(value, isTaskActivityEvent),
  label: "task activity event array",
};

const notificationFeedParser: ResponseParser<NotificationFeed> = {
  isValid: isNotificationFeed,
  label: "notification feed",
};

const taskSubscriptionParser: ResponseParser<TaskSubscription> = {
  isValid: isTaskSubscription,
  label: "task subscription",
};

const taskAttachmentParser: ResponseParser<TaskAttachment> = {
  isValid: isTaskAttachment,
  label: "task attachment",
};

const taskCommentArrayParser: ResponseParser<TaskComment[]> = {
  isValid: (value): value is TaskComment[] => isArrayOf(value, isTaskComment),
  label: "task comment list",
};

const taskCommentParser: ResponseParser<TaskComment> = {
  isValid: isTaskComment,
  label: "task comment",
};

const taskSkillSummaryArrayParser: ResponseParser<TaskSkillSummary[]> = {
  isValid: (value): value is TaskSkillSummary[] => isArrayOf(value, isTaskSkillSummary),
  label: "task skill summary list",
};
const taskSkillDetailParser: ResponseParser<TaskSkillDetail> = {
  isValid: isTaskSkillDetail,
  label: "task skill detail",
};
const taskSkillApplyPreviewParser: ResponseParser<TaskSkillApplyPreview> = {
  isValid: isTaskSkillApplyPreview,
  label: "task skill apply preview",
};
const taskSkillApplyResultParser: ResponseParser<TaskSkillApplyResult> = {
  isValid: isTaskSkillApplyResult,
  label: "task skill apply result",
};

const workspaceStatusArrayParser: ResponseParser<WorkspaceStatus[]> = {
  isValid: (value): value is WorkspaceStatus[] => isArrayOf(value, isWorkspaceStatus),
  label: "workspace status list",
};

const workspaceSummaryArrayParser: ResponseParser<WorkspaceSummary[]> = {
  isValid: (value): value is WorkspaceSummary[] => isArrayOf(value, isWorkspaceSummary),
  label: "workspace summary list",
};
const workspaceSummaryParser: ResponseParser<WorkspaceSummary> = {
  isValid: isWorkspaceSummary,
  label: "workspace summary",
};

function isNotificationFeed(value: unknown): value is NotificationFeed {
  return (
    isJsonObject(value) &&
    isArrayOf(readProperty(value, "items"), isNotificationItem) &&
    isNumber(readProperty(value, "unreadCount")) &&
    hasNullableString(value, "lastReadAt")
  );
}

function isNotificationItem(value: unknown): value is NotificationFeed["items"][number] {
  const kind = isJsonObject(value) ? readProperty(value, "kind") : undefined;
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    (kind === "mention" || kind === "task_assigned" || kind === "task_changed") &&
    hasString(value, "workspaceId") &&
    hasString(value, "taskId") &&
    hasString(value, "projectId") &&
    hasString(value, "projectKey") &&
    isNumber(readProperty(value, "taskNumber")) &&
    hasString(value, "taskTitle") &&
    hasNullableString(value, "actorUserId") &&
    hasNullableString(value, "actorDisplayName") &&
    hasString(value, "eventType") &&
    isJsonObject(readProperty(value, "payload")) &&
    hasString(value, "createdAt") &&
    typeof readProperty(value, "read") === "boolean"
  );
}

function isTaskSubscription(value: unknown): value is TaskSubscription {
  return isJsonObject(value) && typeof readProperty(value, "subscribed") === "boolean";
}

function isHealthResponse(value: unknown): value is HealthResponse {
  return (
    isJsonObject(value) &&
    readString(value, "status") === "ok" &&
    hasString(value, "service") &&
    hasString(value, "version")
  );
}

function isWorkspaceSummary(value: unknown): value is WorkspaceSummary {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "name") &&
    hasString(value, "slug") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isAgentRunSummary(value: unknown): value is AgentRunSummary {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "userId") &&
    isAgentRunSource(readProperty(value, "source")) &&
    hasOptionalNullableString(value, "sourceMessageId") &&
    hasOptionalNullableString(value, "model") &&
    hasString(value, "inputText") &&
    hasOptionalNullableString(value, "finalResponse") &&
    isAgentRunStatus(readProperty(value, "status")) &&
    hasOptionalNullableString(value, "error") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isAgentChatSummary(value: unknown): value is AgentChatSummary {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "title") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isAgentChatDetail(value: unknown): value is AgentChatDetail {
  return (
    isAgentChatSummary(value) &&
    isArrayOf(
      readProperty(value, "messages"),
      (message): message is AgentChatDetail["messages"][number] =>
        isJsonObject(message) &&
        hasString(message, "id") &&
        (readProperty(message, "role") === "user" ||
          readProperty(message, "role") === "assistant") &&
        hasString(message, "content") &&
        hasString(message, "createdAt"),
    )
  );
}

function isAgentRunDetail(value: unknown): value is AgentRunDetail {
  return (
    isAgentRunSummary(value) &&
    isArrayOf(readProperty(value, "toolCalls"), isAgentRunToolCallAudit) &&
    isArrayOf(readProperty(value, "confirmationRequests"), isAgentRunConfirmationLink)
  );
}

function isAgentRunToolCallAudit(value: unknown): value is AgentRunDetail["toolCalls"][number] {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "toolName") &&
    isJsonObject(readProperty(value, "arguments")) &&
    hasOptionalNullableJsonObject(value, "result") &&
    (readProperty(value, "status") === "pending" ||
      readProperty(value, "status") === "success" ||
      readProperty(value, "status") === "error") &&
    hasOptionalNullableString(value, "error") &&
    hasString(value, "createdAt") &&
    hasOptionalNullableString(value, "completedAt")
  );
}

function isAgentRunConfirmationLink(
  value: unknown,
): value is AgentRunDetail["confirmationRequests"][number] {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "kind") &&
    isJsonObject(readProperty(value, "preview")) &&
    (readProperty(value, "status") === "pending" ||
      readProperty(value, "status") === "confirmed" ||
      readProperty(value, "status") === "cancelled" ||
      readProperty(value, "status") === "expired") &&
    hasString(value, "expiresAt") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isProjectSummary(value: unknown): value is ProjectSummary {
  return isProjectDetail(value);
}
function isSavedView(value: unknown): value is SavedView {
  const settings = isJsonObject(value) ? readProperty(value, "settings") : null;
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "userId") &&
    hasString(value, "slug") &&
    hasNullableString(value, "projectId") &&
    hasString(value, "name") &&
    hasNullableString(value, "description") &&
    (readProperty(value, "visibility") === "private" ||
      readProperty(value, "visibility") === "workspace") &&
    typeof readProperty(value, "system") === "boolean" &&
    typeof readProperty(value, "isDefault") === "boolean" &&
    (readProperty(value, "layout") === "list" ||
      readProperty(value, "layout") === "board" ||
      readProperty(value, "layout") === "matrix") &&
    isJsonObject(settings) &&
    isSavedViewGrouping(readProperty(settings, "grouping")) &&
    isSavedViewGrouping(readProperty(settings, "subGrouping")) &&
    isSavedViewOrdering(readProperty(settings, "ordering")) &&
    (readProperty(settings, "orderDirection") === "asc" ||
      readProperty(settings, "orderDirection") === "desc") &&
    hasValidMatrixSettings(settings) &&
    typeof readProperty(settings, "showSubtasks") === "boolean" &&
    typeof readProperty(settings, "showEmptyGroups") === "boolean" &&
    isArrayOf(readProperty(settings, "displayProperties"), isSavedViewDisplayProperty) &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

export function hasValidMatrixSettings(settings: Record<string, unknown>): boolean {
  const primary = readProperty(settings, "matrixRowGrouping");
  const secondary = readProperty(settings, "matrixSubGrouping");
  const order = readProperty(settings, "matrixGroupOrder");
  return (
    (primary === undefined || isValueGrouping(primary)) &&
    (secondary === undefined || secondary === "none" || isValueGrouping(secondary)) &&
    (primary ?? "title") !== (secondary ?? "none") &&
    (order === undefined ||
      (isJsonObject(order) &&
        Object.entries(order).every(
          ([key, values]) =>
            isValueGrouping(key) &&
            Array.isArray(values) &&
            values.every((name: unknown) => typeof name === "string" && name.trim().length > 0),
        )))
  );
}

export function isValueGrouping(
  value: unknown,
): value is NonNullable<SavedView["settings"]["matrixRowGrouping"]> {
  return value === "title" || value === "component" || value === "label";
}

export function isSavedViewGrouping(value: unknown): value is SavedView["settings"]["grouping"] {
  return (
    value === "none" ||
    value === "status" ||
    value === "project" ||
    value === "parent_task" ||
    isValueGrouping(value)
  );
}
function isSavedViewOrdering(value: unknown): boolean {
  return (
    value === "manual" ||
    value === "title" ||
    value === "parent_task_title" ||
    value === "status" ||
    value === "created_at" ||
    value === "updated_at" ||
    value === "due_at"
  );
}
function isSavedViewDisplayProperty(
  value: unknown,
): value is SavedView["settings"]["displayProperties"][number] {
  return (
    value === "status" ||
    value === "project" ||
    value === "assignee" ||
    value === "due_at" ||
    value === "created_at" ||
    value === "updated_at"
  );
}
function isDashboardOverview(value: unknown): value is DashboardOverview {
  return (
    isJsonObject(value) &&
    isArrayOf(readProperty(value, "activeProjects"), isDashboardProject) &&
    isDashboardTaskCounts(readProperty(value, "taskCounts")) &&
    isArrayOf(readProperty(value, "recentActivity"), isDashboardActivity) &&
    isArrayOf(readProperty(value, "pendingConfirmations"), isDashboardConfirmation) &&
    isArrayOf(readProperty(value, "recentAgentRuns"), isDashboardAgentRun)
  );
}
function isMyTasksPage(value: unknown): value is MyTasksPage {
  return (
    isJsonObject(value) &&
    isArrayOf(readProperty(value, "items"), isMyTaskItem) &&
    isNonNegativeInteger(readProperty(value, "page")) &&
    isPositiveInteger(readProperty(value, "pageSize")) &&
    isNonNegativeInteger(readProperty(value, "total"))
  );
}
function isSearchPage(value: unknown): value is SearchPage {
  return (
    isJsonObject(value) &&
    isArrayOf(readProperty(value, "items"), isSearchResult) &&
    isPositiveInteger(readProperty(value, "page")) &&
    isPositiveInteger(readProperty(value, "pageSize")) &&
    isNonNegativeInteger(readProperty(value, "total"))
  );
}
function isSearchResult(value: unknown): value is JsonObject {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    isSearchResultType(readProperty(value, "type")) &&
    hasString(value, "title") &&
    hasNullableString(value, "description") &&
    hasNullableString(value, "projectId")
  );
}
function isSearchResultType(value: unknown): value is "project" | "task" | "task_skill" | "user" {
  return value === "project" || value === "task" || value === "task_skill" || value === "user";
}
function isTaskTablePage(value: unknown): value is TaskTablePage {
  return (
    isJsonObject(value) &&
    isArrayOf(readProperty(value, "items"), isTaskSummary) &&
    isPositiveInteger(readProperty(value, "page")) &&
    isPositiveInteger(readProperty(value, "pageSize")) &&
    isNonNegativeInteger(readProperty(value, "total"))
  );
}
function isDashboardProject(value: unknown): value is JsonObject {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "title") &&
    hasNullableString(value, "status") &&
    hasString(value, "updatedAt")
  );
}
function isDashboardTaskCounts(value: unknown): value is JsonObject {
  return (
    isJsonObject(value) &&
    isNonNegativeInteger(readProperty(value, "assigned")) &&
    isNonNegativeInteger(readProperty(value, "overdue")) &&
    isNonNegativeInteger(readProperty(value, "dueSoon"))
  );
}
function isDashboardActivity(value: unknown): value is JsonObject {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "eventType") &&
    hasString(value, "entityType") &&
    hasString(value, "entityId") &&
    hasNullableString(value, "actorUserId") &&
    hasString(value, "createdAt")
  );
}
function isDashboardConfirmation(value: unknown): value is JsonObject {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "agentRunId") &&
    hasString(value, "kind") &&
    hasString(value, "expiresAt") &&
    hasString(value, "createdAt")
  );
}
function isDashboardAgentRun(value: unknown): value is JsonObject {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    isAgentRunSource(readProperty(value, "source")) &&
    isAgentRunStatus(readProperty(value, "status")) &&
    hasString(value, "inputText") &&
    hasString(value, "createdAt")
  );
}
function isMyTaskItem(value: unknown): value is JsonObject {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "projectId") &&
    hasString(value, "projectTitle") &&
    hasString(value, "title") &&
    hasNullableString(value, "dueAt") &&
    hasNullableString(value, "statusId") &&
    hasNullableString(value, "statusName") &&
    hasNullableString(value, "statusColor") &&
    hasString(value, "position") &&
    hasString(value, "updatedAt")
  );
}
function isConfirmationRequest(value: unknown): value is ConfirmationRequestDetail {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "agentRunId") &&
    hasString(value, "userId") &&
    hasString(value, "kind") &&
    isJsonObject(readProperty(value, "preview")) &&
    hasString(value, "status") &&
    hasString(value, "expiresAt") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isProjectDetail(value: unknown): value is ProjectDetail {
  return (
    isJsonObject(value) &&
    (readProperty(value, "leftByCurrentUser") === undefined ||
      typeof readProperty(value, "leftByCurrentUser") === "boolean") &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "key") &&
    hasString(value, "slug") &&
    hasString(value, "title") &&
    hasOptionalNullableString(value, "description") &&
    hasOptionalNullableString(value, "status") &&
    hasOptionalNullableString(value, "position") &&
    hasString(value, "createdByUserId") &&
    hasOptionalNullableString(value, "archivedAt") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isProjectMatrix(value: unknown): value is ProjectMatrix {
  if (!isJsonObject(value)) return false;

  const columns = readProperty(value, "columns");
  const stages = readProperty(value, "stages");
  const cells = readProperty(value, "cells");

  if (
    !isArrayOf(columns, isTaskSummary) ||
    !isArrayOf(stages, isProjectMatrixStage) ||
    !isArrayOf(cells, isProjectMatrixCell)
  ) {
    return false;
  }
  const columnIds = new Set<string>();
  for (const column of columns) {
    const columnId = readProperty(column, "id");
    if (typeof columnId !== "string") return false;
    columnIds.add(columnId);
  }

  const stageKeys = new Set<string>();
  for (const stage of stages) {
    const stageId = readProperty(stage, "id");
    if (typeof stageId !== "string" && stageId !== null) return false;
    stageKeys.add(toProjectMatrixStageKey(stageId));
  }

  if (columnIds.size !== columns.length || stageKeys.size !== stages.length) return false;
  if (cells.length !== columns.length * stages.length) return false;

  const cellKeys = new Set<string>();
  for (const cell of cells) {
    const columnTaskId = readProperty(cell, "columnTaskId");
    const stageId = readProperty(cell, "stageId");
    if (typeof columnTaskId !== "string" || (typeof stageId !== "string" && stageId !== null)) {
      return false;
    }

    if (!columnIds.has(columnTaskId) || !stageKeys.has(toProjectMatrixStageKey(stageId))) {
      return false;
    }

    const cellKey = `${columnTaskId}:${toProjectMatrixStageKey(stageId)}`;
    if (cellKeys.has(cellKey)) return false;
    cellKeys.add(cellKey);
  }

  return cellKeys.size === columns.length * stages.length;
}

function toProjectMatrixStageKey(stageId: string | null): string {
  return stageId === null ? "null" : `status:${stageId}`;
}

function isProjectMatrixStage(value: unknown): value is JsonObject {
  return (
    isJsonObject(value) &&
    hasNullableString(value, "id") &&
    hasString(value, "name") &&
    hasNullableString(value, "color") &&
    hasString(value, "position") &&
    typeof readProperty(value, "isDone") === "boolean"
  );
}

function isProjectMatrixCell(value: unknown): value is JsonObject {
  return (
    isJsonObject(value) &&
    hasString(value, "columnTaskId") &&
    hasNullableString(value, "stageId") &&
    isArrayOf(readProperty(value, "tasks"), isTaskSummary)
  );
}

function isTaskSummary(value: unknown): value is TaskSummary {
  return isTaskDetail(value);
}

function isTaskDetail(value: unknown): value is TaskDetail {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "projectId") &&
    isPositiveInteger(readProperty(value, "number")) &&
    hasOptionalNullableString(value, "component") &&
    hasOptionalNullableString(value, "parentTaskId") &&
    hasString(value, "title") &&
    hasOptionalNullableString(value, "description") &&
    hasOptionalNullableString(value, "statusId") &&
    hasOptionalNullableString(value, "assigneeUserId") &&
    hasString(value, "createdByUserId") &&
    hasString(value, "position") &&
    hasOptionalNullableString(value, "dueAt") &&
    hasOptionalNullableString(value, "sourceSkillId") &&
    hasOptionalNullableString(value, "sourceSkillVersionId") &&
    isJsonObject(readProperty(value, "metadata")) &&
    hasOptionalNullableString(value, "archivedAt") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isTaskAttachment(value: unknown): value is TaskAttachment {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    isTaskAttachmentTargetType(readProperty(value, "targetType")) &&
    hasString(value, "targetId") &&
    isTaskAttachmentKind(readProperty(value, "kind")) &&
    hasNullableString(value, "title") &&
    hasNullableString(value, "url") &&
    hasNullableString(value, "storageKey") &&
    hasNullableString(value, "telegramFileId") &&
    hasNullableString(value, "mimeType") &&
    hasNullableString(value, "sizeBytes") &&
    hasNullableString(value, "createdByUserId") &&
    hasString(value, "createdAt") &&
    hasNullableString(value, "externalResourceId") &&
    hasNullableString(value, "modifiedAt") &&
    hasNullableString(value, "providerResourceId") &&
    isTaskAttachmentSource(readProperty(value, "source"))
  );
}

function isTaskActivityEvent(value: unknown): value is TaskActivityEvent {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasNullableString(value, "actorUserId") &&
    hasString(value, "eventType") &&
    hasString(value, "entityId") &&
    hasString(value, "entityType") &&
    isJsonObject(readProperty(value, "payload")) &&
    hasString(value, "createdAt")
  );
}

function isTaskComment(value: unknown): value is TaskComment {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "taskId") &&
    hasString(value, "authorUserId") &&
    hasNullableString(value, "agentRunId") &&
    hasNullableString(value, "parentCommentId") &&
    isArrayOf(readProperty(value, "mentionedUserIds"), isString) &&
    hasString(value, "body") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isTaskSkillSummary(value: unknown): value is TaskSkillSummary {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "name") &&
    hasOptionalNullableString(value, "description") &&
    isArrayOf(readProperty(value, "aliases"), isString) &&
    hasString(value, "createdByUserId") &&
    hasOptionalNullableString(value, "archivedAt") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isTaskSkillDetail(value: unknown): value is TaskSkillDetail {
  return (
    isTaskSkillSummary(value) &&
    isArrayOf(readProperty(value, "versions"), isTaskSkillVersionSummary)
  );
}

function isTaskSkillVersionSummary(value: unknown): value is TaskSkillVersionSummary {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "taskSkillId") &&
    isNumber(readProperty(value, "version")) &&
    isJsonObject(readProperty(value, "definition")) &&
    hasString(value, "createdByUserId") &&
    hasString(value, "createdAt")
  );
}

function isTaskSkillApplyPreview(value: unknown): value is TaskSkillApplyPreview {
  return (
    isJsonObject(value) &&
    hasString(value, "workspaceId") &&
    hasString(value, "projectId") &&
    hasString(value, "taskSkillId") &&
    hasString(value, "taskSkillVersionId") &&
    isNumber(readProperty(value, "taskSkillVersion")) &&
    hasString(value, "rootTaskTitle") &&
    isArrayOf(readProperty(value, "subtasks"), isTaskSkillApplyPreviewSubtask)
  );
}

function isTaskSkillApplyPreviewSubtask(
  value: unknown,
): value is components["schemas"]["TaskSkillApplyPreviewSubtaskDto"] {
  return (
    isJsonObject(value) &&
    hasString(value, "title") &&
    (readProperty(value, "source") === "skill" || readProperty(value, "source") === "added")
  );
}

function isTaskSkillApplyResult(value: unknown): value is TaskSkillApplyResult {
  return (
    isJsonObject(value) &&
    hasString(value, "workspaceId") &&
    hasString(value, "projectId") &&
    hasString(value, "taskSkillId") &&
    hasString(value, "taskSkillVersionId") &&
    isNumber(readProperty(value, "taskSkillVersion")) &&
    isTaskDetail(readProperty(value, "rootTask")) &&
    isArrayOf(readProperty(value, "subtasks"), isTaskDetail)
  );
}

function isWorkspaceStatus(value: unknown): value is WorkspaceStatus {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "name") &&
    hasString(value, "color") &&
    hasString(value, "position") &&
    typeof readProperty(value, "isDone") === "boolean" &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isWorkspaceDetail(value: unknown): value is WorkspaceDetail {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "name") &&
    hasString(value, "slug") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt") &&
    hasNullableString(value, "description") &&
    isArrayOf(readProperty(value, "members"), isWorkspaceMember)
  );
}

function isWorkspaceMember(value: unknown): value is WorkspaceMember {
  const role = isJsonObject(value) ? readProperty(value, "role") : undefined;
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "userId") &&
    (role === "owner" || role === "admin" || role === "member" || role === "guest") &&
    hasString(value, "displayName") &&
    hasOptionalNullableString(value, "email") &&
    hasOptionalNullableString(value, "telegramUsername") &&
    hasOptionalNullableString(value, "avatarUrl") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isWorkspaceInvitation(value: unknown): value is WorkspaceInvitation {
  const role = isJsonObject(value) ? readProperty(value, "role") : undefined;
  const status = isJsonObject(value) ? readProperty(value, "status") : undefined;
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "email") &&
    isInvitationRole(role) &&
    isInvitationStatus(status) &&
    hasString(value, "expiresAt") &&
    hasString(value, "createdAt")
  );
}

function isWorkspaceIntegration(value: unknown): value is WorkspaceIntegration {
  const status = isJsonObject(value) ? readProperty(value, "status") : undefined;
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "workspaceId") &&
    hasString(value, "pluginKey") &&
    hasString(value, "pluginVersion") &&
    isWorkspaceIntegrationStatus(status) &&
    isJsonObject(readProperty(value, "config")) &&
    hasString(value, "installedByUserId") &&
    hasNullableString(value, "connectedByUserId") &&
    hasNullableString(value, "connectedAt") &&
    hasNullableString(value, "disconnectedAt") &&
    hasNullableString(value, "lastError") &&
    hasString(value, "createdAt") &&
    hasString(value, "updatedAt")
  );
}

function isIntegrationCatalogItem(value: unknown): value is IntegrationCatalogItem {
  const authKind = isJsonObject(value) ? readProperty(value, "authKind") : undefined;
  const installation = isJsonObject(value) ? readProperty(value, "installation") : undefined;
  const connections = isJsonObject(value) ? readProperty(value, "connections") : undefined;
  const health = isJsonObject(value) ? readProperty(value, "health") : undefined;
  return (
    isJsonObject(value) &&
    hasString(value, "pluginKey") &&
    hasString(value, "pluginVersion") &&
    hasString(value, "name") &&
    hasString(value, "description") &&
    hasString(value, "iconKey") &&
    isIntegrationAuthKind(authKind) &&
    isArrayOf(readProperty(value, "requiredScopes"), isString) &&
    isArrayOf(readProperty(value, "capabilityKinds"), isIntegrationCapabilityKind) &&
    (installation === null || isWorkspaceIntegration(installation)) &&
    isArrayOf(connections, isWorkspaceIntegrationConnection) &&
    (health === null || isWorkspaceIntegrationHealth(health))
  );
}

function isWorkspaceIntegrationConnection(value: unknown): value is WorkspaceIntegrationConnection {
  const telegramSettings = isJsonObject(value)
    ? readProperty(value, "telegramSettings")
    : undefined;
  const projects = isJsonObject(telegramSettings)
    ? readProperty(telegramSettings, "monitorProjectIds")
    : undefined;
  const configured = isJsonObject(telegramSettings)
    ? readProperty(telegramSettings, "monitorConfigured")
    : undefined;
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "providerAccountId") &&
    hasNullableString(value, "displayName") &&
    isIntegrationConnectionStatus(readProperty(value, "status")) &&
    hasString(value, "connectedAt") &&
    hasNullableString(value, "lastError") &&
    (telegramSettings === null ||
      (isJsonObject(telegramSettings) &&
        (projects === undefined ||
          (Array.isArray(projects) && projects.every((id: unknown) => typeof id === "string"))) &&
        (configured === undefined || typeof configured === "boolean") &&
        typeof readProperty(telegramSettings, "conversationHistoryAccess") === "boolean"))
  );
}

function isWorkspaceIntegrationHealth(
  value: unknown,
): value is IntegrationCatalogItem["health"] & JsonObject {
  if (!isJsonObject(value)) return false;
  const connection = readProperty(value, "connection");
  const subscriptions = readProperty(value, "subscriptions");
  const deliveries = readProperty(value, "deliveries");
  const webhooks = readProperty(value, "webhooks");
  return (
    isWorkspaceIntegrationHealthStatus(readProperty(value, "status")) &&
    hasString(value, "checkedAt") &&
    isJsonObject(connection) &&
    isIntegrationConnectionHealthStatus(readProperty(connection, "status")) &&
    hasNullableString(connection, "lastError") &&
    hasNonNegativeIntegerProperties(subscriptions, [
      "activeCount",
      "renewingCount",
      "expiredCount",
      "errorCount",
      "stoppedCount",
    ]) &&
    hasNonNegativeIntegerProperties(deliveries, [
      "pendingCount",
      "processingCount",
      "succeededCount",
      "deadCount",
    ]) &&
    hasNonNegativeIntegerProperties(webhooks, [
      "receivedCount",
      "processingCount",
      "processedCount",
      "ignoredCount",
      "failedCount",
    ])
  );
}

function hasNonNegativeIntegerProperties(value: unknown, keys: readonly string[]): boolean {
  return isJsonObject(value) && keys.every((key) => isNonNegativeInteger(readProperty(value, key)));
}

function isGoogleDriveAuthorizationStart(value: unknown): value is GoogleDriveAuthorizationStart {
  return isJsonObject(value) && hasString(value, "authorizationUrl");
}

function isGoogleDriveOAuthCompletion(value: unknown): value is GoogleDriveOAuthCompletion {
  return (
    isJsonObject(value) &&
    hasString(value, "integrationId") &&
    readProperty(value, "pluginKey") === "google-drive" &&
    readProperty(value, "status") === "connected" &&
    hasString(value, "workspaceId")
  );
}

function isGoogleDrivePickerSession(value: unknown): value is GoogleDrivePickerSession {
  return (
    isJsonObject(value) &&
    hasNonEmptyString(value, "accessToken") &&
    hasNonEmptyString(value, "appId") &&
    hasNonEmptyString(value, "developerKey") &&
    hasString(value, "expiresAt")
  );
}

function isGoogleDriveRootFolder(value: unknown): value is GoogleDriveRootFolder {
  return (
    isJsonObject(value) &&
    hasString(value, "externalResourceId") &&
    hasNonEmptyString(value, "name") &&
    hasNonEmptyString(value, "providerResourceId") &&
    hasNullableString(value, "webUrl")
  );
}

function isGoogleDriveFolderAssignment(value: unknown): value is GoogleDriveFolderAssignment {
  return (
    isGoogleDriveRootFolder(value) &&
    (readProperty(value, "assignmentSource") === "managed" ||
      readProperty(value, "assignmentSource") === "selected") &&
    hasString(value, "targetId") &&
    (readProperty(value, "targetType") === "project" ||
      readProperty(value, "targetType") === "task")
  );
}

function isGoogleDriveFolderAssignmentResponse(
  value: unknown,
): value is GoogleDriveFolderAssignmentResponse {
  if (!isJsonObject(value)) return false;
  const folder = readProperty(value, "folder");
  return folder === null || isGoogleDriveFolderAssignment(folder);
}

function isYandexDiskAuthorizationStart(value: unknown): value is YandexDiskAuthorizationStart {
  return isJsonObject(value) && hasString(value, "authorizationUrl");
}

function isYandexDiskOAuthCompletion(value: unknown): value is YandexDiskOAuthCompletion {
  return (
    isJsonObject(value) &&
    hasString(value, "integrationId") &&
    readProperty(value, "pluginKey") === "yandex-disk" &&
    readProperty(value, "status") === "connected" &&
    hasString(value, "workspaceId")
  );
}

function isYandexDiskRootFolder(value: unknown): value is YandexDiskRootFolder {
  return (
    isJsonObject(value) &&
    hasString(value, "externalResourceId") &&
    hasNonEmptyString(value, "name") &&
    hasNonEmptyString(value, "path") &&
    hasNonEmptyString(value, "providerResourceId") &&
    hasNullableString(value, "webUrl")
  );
}

function isYandexDiskFolderAssignment(value: unknown): value is YandexDiskFolderAssignment {
  return (
    isYandexDiskRootFolder(value) &&
    (readProperty(value, "assignmentSource") === "managed" ||
      readProperty(value, "assignmentSource") === "selected") &&
    hasString(value, "targetId") &&
    (readProperty(value, "targetType") === "project" ||
      readProperty(value, "targetType") === "task")
  );
}

function isYandexDiskFolderAssignmentResponse(
  value: unknown,
): value is YandexDiskFolderAssignmentResponse {
  if (!isJsonObject(value)) return false;
  const folder = readProperty(value, "folder");
  return folder === null || isYandexDiskFolderAssignment(folder);
}

function isTelegramConnectToken(value: unknown): value is TelegramConnectToken {
  return (
    isJsonObject(value) && hasNonEmptyString(value, "command") && hasString(value, "expiresAt")
  );
}

function isTelegramBrowserConnectWorkspace(
  value: unknown,
): value is TelegramBrowserConnectWorkspace {
  return (
    isJsonObject(value) &&
    hasString(value, "id") &&
    hasString(value, "name") &&
    hasString(value, "slug")
  );
}

function isTelegramBrowserConnectPreview(value: unknown): value is TelegramBrowserConnectPreview {
  if (!isJsonObject(value)) return false;
  const mode = readProperty(value, "mode");
  const workspace = readProperty(value, "workspace");
  const workspaces = readProperty(value, "workspaces");
  return (
    (mode === "link_identity" || mode === "connect_chat") &&
    hasNullableString(value, "chatTitle") &&
    hasString(value, "expiresAt") &&
    (workspace === null || isTelegramBrowserConnectWorkspace(workspace)) &&
    isArrayOf(workspaces, isTelegramBrowserConnectWorkspace)
  );
}

function isTelegramBrowserConnectResult(value: unknown): value is TelegramBrowserConnectResult {
  if (!isJsonObject(value)) return false;
  const status = readProperty(value, "status");
  return (
    (status === "identity_linked" || status === "chat_connected") &&
    hasNullableString(value, "chatTitle") &&
    isTelegramBrowserConnectWorkspace(readProperty(value, "workspace"))
  );
}

function isWorkspaceIntegrationStatus(value: unknown): boolean {
  return (
    value === "authorizing" ||
    value === "connected" ||
    value === "disconnected" ||
    value === "error"
  );
}

function isWorkspaceIntegrationHealthStatus(value: unknown): boolean {
  return value === "healthy" || value === "degraded" || value === "error" || value === "inactive";
}

function isIntegrationConnectionHealthStatus(value: unknown): boolean {
  return (
    value === "connected" || value === "disconnected" || value === "error" || value === "missing"
  );
}

function isIntegrationConnectionStatus(
  value: unknown,
): value is IntegrationCatalogItem["connections"][number]["status"] {
  return value === "connected" || value === "disconnected" || value === "error";
}

function isIntegrationAuthKind(value: unknown): value is IntegrationCatalogItem["authKind"] {
  return value === "app_installation" || value === "bot_token" || value === "oauth2";
}

function isIntegrationCapabilityKind(
  value: unknown,
): value is IntegrationCatalogItem["capabilityKinds"][number] {
  return (
    value === "agent_tool_provider" ||
    value === "attachment_exporter" ||
    value === "conversation_ingress" ||
    value === "domain_event_consumer" ||
    value === "resource_provider" ||
    value === "webhook_handler"
  );
}

function isInvitationPreview(value: unknown): value is InvitationPreview {
  const role = isJsonObject(value) ? readProperty(value, "role") : undefined;
  const status = isJsonObject(value) ? readProperty(value, "status") : undefined;
  return (
    isJsonObject(value) &&
    hasString(value, "workspaceId") &&
    hasString(value, "workspaceName") &&
    hasString(value, "email") &&
    isInvitationRole(role) &&
    isInvitationStatus(status) &&
    hasString(value, "expiresAt")
  );
}

function isInvitationRole(value: unknown): value is WorkspaceInvitation["role"] {
  return value === "admin" || value === "member" || value === "guest";
}

function isInvitationStatus(value: unknown): value is WorkspaceInvitation["status"] {
  return value === "pending" || value === "expired" || value === "used" || value === "revoked";
}

function isAcceptInvitationResult(value: unknown): value is AcceptInvitationResult {
  return (
    isJsonObject(value) &&
    isWorkspaceSummary(readProperty(value, "workspace")) &&
    isWorkspaceMember(readProperty(value, "member"))
  );
}

function isTelegramIdentityLinkStatus(value: unknown): value is TelegramIdentityLinkStatus {
  return (
    isJsonObject(value) &&
    hasString(value, "telegramId") &&
    hasString(value, "linkedAt") &&
    hasNullableString(value, "lastSeenAt")
  );
}

function isLinkedTelegramIdentity(value: unknown): value is LinkedTelegramIdentity {
  return isJsonObject(value) && hasString(value, "telegramId") && hasString(value, "userId");
}

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isArrayOf<TValue>(
  value: unknown,
  predicate: (item: unknown) => item is TValue,
): value is TValue[] {
  return Array.isArray(value) && value.every((item) => predicate(item));
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isAgentRunSource(value: unknown): boolean {
  return value === "telegram" || value === "web" || value === "mini_app";
}

function isAgentRunStatus(value: unknown): boolean {
  return (
    value === "running" ||
    value === "waiting_confirmation" ||
    value === "completed" ||
    value === "failed"
  );
}

function isTaskAttachmentKind(value: unknown): boolean {
  return value === "file" || value === "link" || value === "telegram_file";
}

function isTaskAttachmentTargetType(value: unknown): boolean {
  return value === "task" || value === "project" || value === "comment";
}

function isTaskAttachmentSource(value: unknown): boolean {
  return value === "google_drive" || value === "native" || value === "yandex_disk";
}

function hasString(value: JsonObject, key: string): boolean {
  return typeof readProperty(value, key) === "string";
}

function hasNonEmptyString(value: JsonObject, key: string): boolean {
  const property = readProperty(value, key);
  return typeof property === "string" && property.length > 0;
}

function hasOptionalNullableString(value: JsonObject, key: string): boolean {
  const propertyValue = readProperty(value, key);
  return propertyValue === undefined || propertyValue === null || typeof propertyValue === "string";
}

function hasOptionalNullableJsonObject(value: JsonObject, key: string): boolean {
  const propertyValue = readProperty(value, key);

  return propertyValue === null || isJsonObject(propertyValue);
}
function hasNullableString(value: JsonObject, key: string): boolean {
  const propertyValue = readProperty(value, key);
  return propertyValue === null || typeof propertyValue === "string";
}
function isNonNegativeInteger(value: unknown): boolean {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}
function isPositiveInteger(value: unknown): boolean {
  return typeof value === "number" && Number.isInteger(value) && value >= 1;
}
function isNumber(value: unknown): boolean {
  return typeof value === "number";
}

function readString(value: JsonObject, key: string): string | null {
  const propertyValue = readProperty(value, key);
  return typeof propertyValue === "string" ? propertyValue : null;
}

function readProperty(value: JsonObject, key: string): unknown {
  return value[key];
}
