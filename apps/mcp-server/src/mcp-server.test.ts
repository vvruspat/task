import assert from "node:assert/strict";
import test from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { type CallToolResult, CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import type {
  AddTaskSubtasksRequest,
  ApplyTaskSkillResponse,
  ArchiveProjectRequest,
  ArchiveTaskRequest,
  ConfirmationRequestDetailResponse,
  ConfirmationRequestSummaryResponse,
  CreateProjectRequest,
  CreateTaskFileAttachmentRequest,
  CreateTaskLinkAttachmentRequest,
  CreateTaskRequest,
  CreateTaskTelegramFileAttachmentRequest,
  GetWorkspaceRequest,
  ListTaskAttachmentsRequest,
  ListWorkspaceMembersRequest,
  MoveTaskRequest,
  PreviewTaskSkillApplyResponse,
  ProjectDetailResponse,
  ProjectSummaryResponse,
  TaskAttachmentResponse,
  TaskBackendClient,
  TaskCommentResponse,
  TaskDetailResponse,
  TaskSkillApplyRequest,
  TaskSkillDetailResponse,
  TaskSkillSummaryResponse,
  TaskSummaryResponse,
  UpdateProjectRequest,
  UpdateTaskAssigneeRequest,
  UpdateTaskDueDateRequest,
  UpdateTaskRequest,
  UpdateTaskStatusRequest,
  WorkspaceDetailResponse,
  WorkspaceMemberResponse,
  WorkspaceStatusResponse,
  WorkspaceSummaryResponse,
} from "./backend-client.js";
import { createChatProjectServer } from "./chat-project.js";
import {
  createTaskMcpServer,
  registerAttachmentTools,
  registerCommentTools,
  registerConfirmationTools,
  registerProjectTools,
  registerStatusTools,
  registerSummaryTools,
  registerTaskSkillApplyTools,
  registerTaskTools,
  registerWorkspaceTools,
  type TaskMcpToolRegistrar,
  taskMcpServerInstructions,
} from "./mcp-server.js";

const workspaceId = "11111111-1111-4111-8111-111111111111";
const projectId = "22222222-2222-4222-8222-222222222222";
const taskSkillId = "33333333-3333-4333-8333-333333333333";
const taskSkillVersionId = "44444444-4444-4444-8444-444444444444";
const userId = "55555555-5555-4555-8555-555555555555";
const rootTaskId = "66666666-6666-4666-8666-666666666666";
const statusId = "88888888-8888-4888-8888-888888888888";
const assigneeUserId = "99999999-9999-4999-8999-999999999999";
const timestamp = "2026-01-01T00:00:00.000Z";
const dueAt = "2026-01-03T12:00:00.000Z";
const commentId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const confirmationRequestId = "12121212-1212-4121-8121-121212121212";
const agentRunId = "13131313-1313-4131-8131-131313131313";

const workspaceResponse: WorkspaceSummaryResponse = {
  id: workspaceId,
  name: "Studio",
  slug: "studio",
  createdAt: timestamp,
  updatedAt: timestamp,
};

const workspaceMemberResponse: WorkspaceMemberResponse = {
  id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  workspaceId,
  userId,
  role: "admin",
  displayName: "Alex",
  email: "alex@example.com",
  avatarUrl: null,
  createdAt: timestamp,
  updatedAt: timestamp,
};

const workspaceDetailResponse: WorkspaceDetailResponse = {
  ...workspaceResponse,
  description: null,
  members: [workspaceMemberResponse],
};

const toolInput = {
  workspaceId,
  taskSkillId,
  userId,
  projectId,
  rootTaskTitle: "Intro",
};

const previewResponse: PreviewTaskSkillApplyResponse = {
  workspaceId,
  projectId,
  taskSkillId,
  taskSkillVersionId,
  taskSkillVersion: 1,
  rootTaskTitle: "Intro",
  subtasks: [{ title: "Lyrics", labels: [], source: "skill" }],
};

const applyResponse: ApplyTaskSkillResponse = {
  workspaceId,
  projectId,
  taskSkillId,
  taskSkillVersionId,
  taskSkillVersion: 1,
  rootTask: {
    id: rootTaskId,
    workspaceId,
    projectId,
    number: 1,
    parentTaskId: null,
    title: "Intro",
    description: null,
    statusId: null,
    assigneeUserId: null,
    createdByUserId: userId,
    position: "0",
    dueAt: null,
    sourceSkillId: taskSkillId,
    sourceSkillVersionId: taskSkillVersionId,
    metadata: {},
    archivedAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  },
  subtasks: [],
};

const projectResponse: ProjectSummaryResponse = {
  id: projectId,
  workspaceId,
  key: "AR",
  slug: "album-release",
  title: "Album Release",
  createdByUserId: userId,
  createdAt: timestamp,
  updatedAt: timestamp,
};

const projectDetailResponse: ProjectDetailResponse = {
  ...projectResponse,
};

const statusResponse: WorkspaceStatusResponse = {
  id: statusId,
  workspaceId,
  projectId,
  name: "In progress",
  color: "#3b82f6",
  position: "1000",
  isDone: false,
  createdAt: timestamp,
  updatedAt: timestamp,
};

const taskSkillResponse: TaskSkillSummaryResponse = {
  id: taskSkillId,
  workspaceId,
  name: "Song",
  description: "Song production template",
  aliases: ["track"],
  createdByUserId: userId,
  archivedAt: null,
  createdAt: timestamp,
  updatedAt: timestamp,
};

const taskSkillDetailResponse: TaskSkillDetailResponse = {
  ...taskSkillResponse,
  versions: [
    {
      id: taskSkillVersionId,
      workspaceId,
      taskSkillId,
      version: 1,
      definition: {
        subtasks: [{ title: "Lyrics" }],
      },
      createdByUserId: userId,
      createdAt: timestamp,
    },
  ],
};

const confirmationRequestResponse: ConfirmationRequestDetailResponse = {
  id: confirmationRequestId,
  workspaceId,
  agentRunId,
  userId,
  kind: "task_skill.apply",
  preview: {
    rootTaskTitle: "Intro",
  },
  status: "pending",
  expiresAt: timestamp,
  createdAt: timestamp,
  updatedAt: timestamp,
};

const commentResponse: TaskCommentResponse = {
  agentRunId: null,
  id: commentId,
  workspaceId,
  taskId: rootTaskId,
  authorUserId: userId,
  parentCommentId: null,
  mentionedUserIds: [],
  body: "Bass take is ready for review.",
  createdAt: timestamp,
  updatedAt: timestamp,
};

const attachmentResponse: TaskAttachmentResponse = {
  id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  workspaceId,
  targetType: "task",
  targetId: rootTaskId,
  kind: "link",
  title: "Reference mix",
  url: "https://example.com/reference",
  storageKey: null,
  telegramFileId: null,
  mimeType: null,
  sizeBytes: null,
  createdByUserId: userId,
  createdAt: timestamp,
  externalResourceId: null,
  modifiedAt: null,
  providerResourceId: null,
  source: "native",
};

const taskResponse: TaskSummaryResponse = {
  id: rootTaskId,
  workspaceId,
  projectId,
  number: 1,
  parentTaskId: null,
  title: "Intro",
  description: null,
  statusId: null,
  assigneeUserId: null,
  createdByUserId: userId,
  position: "0",
  dueAt: null,
  sourceSkillId: taskSkillId,
  sourceSkillVersionId: taskSkillVersionId,
  metadata: {},
  archivedAt: null,
  createdAt: timestamp,
  updatedAt: timestamp,
};

test("registerWorkspaceTools registers workspace context tools", async () => {
  const toolCalls: RegisteredToolCall[] = [];
  const getCurrentCalls: GetWorkspaceRequest[] = [];
  const memberCalls: ListWorkspaceMembersRequest[] = [];
  const resolveUserInputs: unknown[] = [];
  const registrar = createRegistrar(toolCalls);

  registerWorkspaceTools(registrar, {
    getCurrent: async (input: unknown): Promise<WorkspaceDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected workspace get current input.");
      }
      getCurrentCalls.push({
        workspaceId: readString(input, "workspaceId"),
        userId: readString(input, "userId"),
      });
      return workspaceDetailResponse;
    },
    listMembers: async (input: unknown): Promise<WorkspaceMemberResponse[]> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected workspace member list input.");
      }
      memberCalls.push({
        workspaceId: readString(input, "workspaceId"),
        userId: readString(input, "userId"),
      });
      return [workspaceMemberResponse];
    },
    resolveUser: async (input: unknown): Promise<WorkspaceMemberResponse[]> => {
      resolveUserInputs.push(input);
      return [workspaceMemberResponse];
    },
  });

  assert.deepEqual(
    toolCalls.map((call) => call.name),
    ["workspace.get_current", "user.list_workspace_members", "user.resolve"],
  );
  assert.equal(toolCalls[0]?.config.title, "Get current workspace");
  assert.equal(toolCalls[1]?.config.title, "List workspace members");
  assert.equal(toolCalls[2]?.config.title, "Resolve user");

  const getCurrentCall = toolCalls[0];
  assert.ok(getCurrentCall !== undefined);
  const getCurrentResult = await getCurrentCall.callback({
    workspaceId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(getCurrentResult)), workspaceDetailResponse);
  assert.deepEqual(getCurrentCalls, [{ workspaceId, userId }]);

  const memberCall = toolCalls[1];
  assert.ok(memberCall !== undefined);
  const memberResult = await memberCall.callback({
    workspaceId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(memberResult)), [workspaceMemberResponse]);
  assert.deepEqual(memberCalls, [{ workspaceId, userId }]);

  const resolveUserCall = toolCalls[2];
  assert.ok(resolveUserCall !== undefined);
  const resolveUserInput = {
    workspaceId,
    userId,
    query: "alex",
    limit: 1,
  };
  const resolveUserResult = await resolveUserCall.callback(resolveUserInput);

  assert.deepEqual(JSON.parse(readTextResult(resolveUserResult)), [workspaceMemberResponse]);
  assert.deepEqual(resolveUserInputs, [resolveUserInput]);
});

test("registerProjectTools registers project tools", async () => {
  const toolCalls: RegisteredToolCall[] = [];
  const createCalls: CreateProjectRequest[] = [];
  const archiveCalls: ArchiveProjectRequest[] = [];
  const updateCalls: UpdateProjectRequest[] = [];
  const registrar = createRegistrar(toolCalls);

  registerProjectTools(registrar, {
    create: async (input: unknown): Promise<ProjectDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected project create input.");
      }
      createCalls.push({
        workspaceId: readString(input, "workspaceId"),
        userId: readString(input, "userId"),
        body: {
          title: readString(input, "title"),
        },
      });
      return projectDetailResponse;
    },
    get: async (input: unknown): Promise<ProjectDetailResponse> => {
      assert.deepEqual(input, {
        workspaceId,
        projectId,
        userId,
      });
      return projectDetailResponse;
    },
    archive: async (input: unknown): Promise<ProjectDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected project archive input.");
      }
      archiveCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        userId: readString(input, "userId"),
      });
      return {
        ...projectDetailResponse,
        archivedAt: timestamp,
      };
    },
    update: async (input: unknown): Promise<ProjectDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected project update input.");
      }
      updateCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        userId: readString(input, "userId"),
        body: {
          title: readString(input, "title"),
        },
      });
      return projectDetailResponse;
    },
    search: async (input: unknown): Promise<ProjectSummaryResponse[]> => {
      assert.deepEqual(input, {
        workspaceId,
        userId,
        query: "album",
        limit: 1,
      });
      return [projectResponse];
    },
  });

  assert.deepEqual(
    toolCalls.map((call) => call.name),
    ["project.create", "project.get", "project.archive", "project.update", "project.search"],
  );
  assert.equal(toolCalls[0]?.config.title, "Create project");
  assert.equal(toolCalls[1]?.config.title, "Get project");
  assert.equal(toolCalls[2]?.config.title, "Archive project");
  assert.equal(toolCalls[3]?.config.title, "Update project");
  assert.equal(toolCalls[4]?.config.title, "Search projects");

  const createCall = toolCalls[0];
  assert.ok(createCall !== undefined);
  const createResult = await createCall.callback({
    workspaceId,
    userId,
    title: "Album Release",
  });

  assert.deepEqual(JSON.parse(readTextResult(createResult)), projectDetailResponse);
  assert.deepEqual(createCalls, [
    {
      workspaceId,
      userId,
      body: {
        title: "Album Release",
      },
    },
  ]);

  const getCall = toolCalls[1];
  assert.ok(getCall !== undefined);
  const getResult = await getCall.callback({
    workspaceId,
    projectId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(getResult)), projectDetailResponse);

  const archiveCall = toolCalls[2];
  assert.ok(archiveCall !== undefined);
  const archiveResult = await archiveCall.callback({
    workspaceId,
    projectId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(archiveResult)), {
    ...projectDetailResponse,
    archivedAt: timestamp,
  });
  assert.deepEqual(archiveCalls, [{ workspaceId, projectId, userId }]);

  const updateCall = toolCalls[3];
  assert.ok(updateCall !== undefined);
  const updateResult = await updateCall.callback({
    workspaceId,
    projectId,
    userId,
    title: "Updated Release",
  });

  assert.deepEqual(JSON.parse(readTextResult(updateResult)), projectDetailResponse);
  assert.deepEqual(updateCalls, [
    {
      workspaceId,
      projectId,
      userId,
      body: {
        title: "Updated Release",
      },
    },
  ]);

  const searchCall = toolCalls[4];
  assert.ok(searchCall !== undefined);
  const searchResult = await searchCall.callback({
    workspaceId,
    userId,
    query: "album",
    limit: 1,
  });

  assert.deepEqual(JSON.parse(readTextResult(searchResult)), [projectResponse]);
});

test("registerStatusTools registers status tools", async () => {
  const toolCalls: RegisteredToolCall[] = [];
  const listCalls: Array<{ workspaceId: string; userId: string }> = [];
  const registrar = createRegistrar(toolCalls);

  registerStatusTools(registrar, {
    list: async (input: unknown): Promise<WorkspaceStatusResponse[]> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected status list input.");
      }
      listCalls.push({
        workspaceId: readString(input, "workspaceId"),
        userId: readString(input, "userId"),
      });
      return [statusResponse];
    },
  });

  assert.deepEqual(
    toolCalls.map((call) => call.name),
    ["status.list"],
  );
  assert.equal(toolCalls[0]?.config.title, "List statuses");

  const listCall = toolCalls[0];
  assert.ok(listCall !== undefined);
  const listResult = await listCall.callback({
    workspaceId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(listResult)), [statusResponse]);
  assert.deepEqual(listCalls, [{ workspaceId, userId }]);
});

test("registerCommentTools registers comment tools", async () => {
  const toolCalls: RegisteredToolCall[] = [];
  const listCalls: Array<{
    workspaceId: string;
    projectId: string;
    taskId: string;
    userId: string;
  }> = [];
  const createCalls: Array<{
    workspaceId: string;
    projectId: string;
    taskId: string;
    userId: string;
    body: {
      body: string;
    };
  }> = [];
  const registrar = createRegistrar(toolCalls);

  registerCommentTools(registrar, {
    create: async (input: unknown): Promise<TaskCommentResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected comment create input.");
      }
      createCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          body: readString(input, "body"),
        },
      });
      return commentResponse;
    },
    list: async (input: unknown): Promise<TaskCommentResponse[]> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected comment list input.");
      }
      listCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
      });
      return [commentResponse];
    },
  });

  assert.deepEqual(
    toolCalls.map((call) => call.name),
    ["comment.create", "task.comment", "comment.list"],
  );
  assert.equal(toolCalls[0]?.config.title, "Create comment");
  assert.equal(toolCalls[1]?.config.title, "Comment on task");
  assert.equal(toolCalls[2]?.config.title, "List comments");

  const createCall = toolCalls[0];
  assert.ok(createCall !== undefined);
  const createResult = await createCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    body: "Bass take is ready for review.",
  });

  assert.deepEqual(JSON.parse(readTextResult(createResult)), commentResponse);

  const taskCommentCall = toolCalls[1];
  assert.ok(taskCommentCall !== undefined);
  const taskCommentResult = await taskCommentCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    body: "Bass take is ready for review.",
  });

  assert.deepEqual(JSON.parse(readTextResult(taskCommentResult)), commentResponse);
  assert.deepEqual(createCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        body: "Bass take is ready for review.",
      },
    },
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        body: "Bass take is ready for review.",
      },
    },
  ]);

  const listCall = toolCalls[2];
  assert.ok(listCall !== undefined);
  const listResult = await listCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(listResult)), [commentResponse]);
  assert.deepEqual(listCalls, [{ workspaceId, projectId, taskId: rootTaskId, userId }]);
});

test("registerAttachmentTools registers attachment tools", async () => {
  const toolCalls: RegisteredToolCall[] = [];
  const listCalls: ListTaskAttachmentsRequest[] = [];
  const createLinkCalls: CreateTaskLinkAttachmentRequest[] = [];
  const createFileCalls: CreateTaskFileAttachmentRequest[] = [];
  const createTelegramFileCalls: CreateTaskTelegramFileAttachmentRequest[] = [];
  const resolvePendingTelegramFileCalls: CreateTaskTelegramFileAttachmentRequest[] = [];
  const registrar = createRegistrar(toolCalls);

  registerAttachmentTools(registrar, {
    createLink: async (input: unknown): Promise<TaskAttachmentResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected attachment create link input.");
      }
      createLinkCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          url: readString(input, "url"),
          title: readNullableString(input, "title"),
        },
      });
      return attachmentResponse;
    },
    createFile: async (input: unknown): Promise<TaskAttachmentResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected attachment create file input.");
      }
      createFileCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          storageKey: readString(input, "storageKey"),
          title: readNullableString(input, "title"),
          mimeType: readNullableString(input, "mimeType"),
          sizeBytes: readNullableString(input, "sizeBytes"),
        },
      });
      return {
        ...attachmentResponse,
        kind: "file",
        url: null,
        storageKey: "workspaces/acme/tasks/reference-mix.wav",
        mimeType: "audio/wav",
        sizeBytes: "18432000",
      };
    },
    createTelegramFile: async (input: unknown): Promise<TaskAttachmentResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected attachment create Telegram file input.");
      }
      createTelegramFileCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          telegramFileId: readString(input, "telegramFileId"),
          title: readNullableString(input, "title"),
          mimeType: readNullableString(input, "mimeType"),
          sizeBytes: readNullableString(input, "sizeBytes"),
        },
      });
      return {
        ...attachmentResponse,
        kind: "telegram_file",
        url: null,
        storageKey: null,
        telegramFileId: "BQACAgIAAxkBAAIBR2Z",
        mimeType: "audio/mpeg",
        sizeBytes: "2048",
      };
    },
    resolvePendingTelegramFile: async (input: unknown): Promise<TaskAttachmentResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected attachment resolve pending Telegram file input.");
      }
      resolvePendingTelegramFileCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          telegramFileId: readString(input, "telegramFileId"),
          title: readNullableString(input, "title"),
          mimeType: readNullableString(input, "mimeType"),
          sizeBytes: readNullableString(input, "sizeBytes"),
        },
      });
      return {
        ...attachmentResponse,
        kind: "telegram_file",
        url: null,
        storageKey: null,
        telegramFileId: "BQACAgIAAxkBAAIBR2Z",
        mimeType: "audio/mpeg",
        sizeBytes: "2048",
      };
    },
    list: async (input: unknown): Promise<TaskAttachmentResponse[]> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected attachment list input.");
      }
      listCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
      });
      return [attachmentResponse];
    },
  });

  assert.deepEqual(
    toolCalls.map((call) => call.name),
    [
      "attachment.add_link",
      "attachment.create_link",
      "attachment.add_file",
      "attachment.add_telegram_file",
      "attachment.resolve_pending_telegram_file",
      "attachment.list",
    ],
  );
  assert.equal(toolCalls[0]?.config.title, "Add link attachment");
  assert.equal(toolCalls[1]?.config.title, "Create link attachment");
  assert.equal(toolCalls[2]?.config.title, "Add file attachment");
  assert.equal(toolCalls[3]?.config.title, "Add Telegram file attachment");
  assert.equal(toolCalls[4]?.config.title, "Resolve Telegram file attachment");
  assert.equal(toolCalls[5]?.config.title, "List attachments");

  const addLinkCall = toolCalls[0];
  assert.ok(addLinkCall !== undefined);
  const addLinkResult = await addLinkCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    url: "https://example.com/reference",
    title: "Reference mix",
  });

  assert.deepEqual(JSON.parse(readTextResult(addLinkResult)), attachmentResponse);

  const createLinkCall = toolCalls[1];
  assert.ok(createLinkCall !== undefined);
  const createLinkResult = await createLinkCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    url: "https://example.com/reference",
    title: "Reference mix",
  });

  assert.deepEqual(JSON.parse(readTextResult(createLinkResult)), attachmentResponse);
  assert.deepEqual(createLinkCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        url: "https://example.com/reference",
        title: "Reference mix",
      },
    },
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        url: "https://example.com/reference",
        title: "Reference mix",
      },
    },
  ]);

  const addFileCall = toolCalls[2];
  assert.ok(addFileCall !== undefined);
  const addFileResult = await addFileCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    storageKey: "workspaces/acme/tasks/reference-mix.wav",
    title: "Reference mix.wav",
    mimeType: "audio/wav",
    sizeBytes: "18432000",
  });

  assert.deepEqual(JSON.parse(readTextResult(addFileResult)), {
    ...attachmentResponse,
    kind: "file",
    url: null,
    storageKey: "workspaces/acme/tasks/reference-mix.wav",
    mimeType: "audio/wav",
    sizeBytes: "18432000",
  });
  assert.deepEqual(createFileCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        storageKey: "workspaces/acme/tasks/reference-mix.wav",
        title: "Reference mix.wav",
        mimeType: "audio/wav",
        sizeBytes: "18432000",
      },
    },
  ]);

  const addTelegramFileCall = toolCalls[3];
  assert.ok(addTelegramFileCall !== undefined);
  const telegramFileToolInput = {
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    telegramFileId: "BQACAgIAAxkBAAIBR2Z",
    title: "Reference from Telegram",
    mimeType: "audio/mpeg",
    sizeBytes: "2048",
  };
  const addTelegramFileResult = await addTelegramFileCall.callback(telegramFileToolInput);

  assert.deepEqual(JSON.parse(readTextResult(addTelegramFileResult)), {
    ...attachmentResponse,
    kind: "telegram_file",
    url: null,
    storageKey: null,
    telegramFileId: "BQACAgIAAxkBAAIBR2Z",
    mimeType: "audio/mpeg",
    sizeBytes: "2048",
  });

  const resolvePendingTelegramFileCall = toolCalls[4];
  assert.ok(resolvePendingTelegramFileCall !== undefined);
  const resolvePendingTelegramFileResult =
    await resolvePendingTelegramFileCall.callback(telegramFileToolInput);

  assert.deepEqual(JSON.parse(readTextResult(resolvePendingTelegramFileResult)), {
    ...attachmentResponse,
    kind: "telegram_file",
    url: null,
    storageKey: null,
    telegramFileId: "BQACAgIAAxkBAAIBR2Z",
    mimeType: "audio/mpeg",
    sizeBytes: "2048",
  });
  assert.deepEqual(createTelegramFileCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        telegramFileId: "BQACAgIAAxkBAAIBR2Z",
        title: "Reference from Telegram",
        mimeType: "audio/mpeg",
        sizeBytes: "2048",
      },
    },
  ]);
  assert.deepEqual(resolvePendingTelegramFileCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        telegramFileId: "BQACAgIAAxkBAAIBR2Z",
        title: "Reference from Telegram",
        mimeType: "audio/mpeg",
        sizeBytes: "2048",
      },
    },
  ]);

  const listCall = toolCalls[5];
  assert.ok(listCall !== undefined);
  const listResult = await listCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(listResult)), [attachmentResponse]);
  assert.deepEqual(listCalls, [{ workspaceId, projectId, taskId: rootTaskId, userId }]);
});

test("registerSummaryTools registers summary tools", async () => {
  const toolCalls: RegisteredToolCall[] = [];
  const summaryCalls: Array<{
    workspaceId: string;
    projectId: string;
    taskId: string;
    userId: string;
  }> = [];
  const projectSummaryCalls: Array<{
    workspaceId: string;
    projectId: string;
    userId: string;
  }> = [];
  const workspaceSummaryCalls: Array<{
    workspaceId: string;
    userId: string;
  }> = [];
  const userSummaryCalls: Array<{
    workspaceId: string;
    userId: string;
    targetUserId: string;
  }> = [];
  const registrar = createRegistrar(toolCalls);

  registerSummaryTools(registrar, {
    project: async (input: unknown) => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected project summary input.");
      }
      projectSummaryCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        userId: readString(input, "userId"),
      });
      return {
        project: {
          id: projectId,
          workspaceId,
          title: "Album Release",
          description: null,
          status: "active",
          archivedAt: null,
          updatedAt: timestamp,
        },
        counts: {
          tasks: 1,
          parentTasks: 1,
          subtasks: 0,
          assignedTasks: 1,
          unassignedTasks: 0,
          dueTasks: 1,
        },
        recentTasks: [],
      };
    },
    task: async (input: unknown) => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected task summary input.");
      }
      summaryCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
      });
      return {
        task: {
          id: rootTaskId,
          workspaceId,
          projectId,
          parentTaskId: null,
          title: "Intro",
          description: null,
          statusId: null,
          assigneeUserId: null,
          dueAt: null,
          archivedAt: null,
          updatedAt: timestamp,
        },
        counts: {
          comments: 1,
          attachments: 1,
        },
        recentComments: [],
        recentAttachments: [],
      };
    },
    user: async (input: unknown) => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected user summary input.");
      }
      userSummaryCalls.push({
        workspaceId: readString(input, "workspaceId"),
        userId: readString(input, "userId"),
        targetUserId: readString(input, "targetUserId"),
      });
      return {
        user: {
          userId: assigneeUserId,
          role: "member",
          displayName: "Sam",
          email: null,
          avatarUrl: null,
        },
        counts: {
          assignedTasks: 1,
          openAssignedTasks: 1,
          doneAssignedTasks: 0,
          dueAssignedTasks: 1,
          projectsWithAssignedTasks: 1,
        },
        recentAssignedTasks: [
          {
            id: rootTaskId,
            projectId,
            projectTitle: "Album Release",
            parentTaskId: null,
            title: "Intro",
            statusId,
            statusName: "In progress",
            isDone: false,
            dueAt,
            updatedAt: timestamp,
          },
        ],
      };
    },
    workspace: async (input: unknown) => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected workspace summary input.");
      }
      workspaceSummaryCalls.push({
        workspaceId: readString(input, "workspaceId"),
        userId: readString(input, "userId"),
      });
      return {
        workspace: {
          id: workspaceId,
          name: "Studio",
          slug: "studio",
          updatedAt: timestamp,
        },
        counts: {
          members: 1,
          projects: 1,
          statuses: 1,
          taskSkills: 1,
        },
        members: [],
        recentProjects: [],
        statuses: [],
        taskSkills: [],
      };
    },
  });

  assert.deepEqual(
    toolCalls.map((call) => call.name),
    ["summary.project", "summary.task", "summary.user", "summary.workspace"],
  );
  assert.equal(toolCalls[0]?.config.title, "Summarize project");
  assert.equal(toolCalls[1]?.config.title, "Summarize task");
  assert.equal(toolCalls[2]?.config.title, "Summarize user");
  assert.equal(toolCalls[3]?.config.title, "Summarize workspace");

  const projectSummaryCall = toolCalls[0];
  assert.ok(projectSummaryCall !== undefined);
  const projectSummaryResult = await projectSummaryCall.callback({
    workspaceId,
    projectId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(projectSummaryResult)), {
    project: {
      id: projectId,
      workspaceId,
      title: "Album Release",
      description: null,
      status: "active",
      archivedAt: null,
      updatedAt: timestamp,
    },
    counts: {
      tasks: 1,
      parentTasks: 1,
      subtasks: 0,
      assignedTasks: 1,
      unassignedTasks: 0,
      dueTasks: 1,
    },
    recentTasks: [],
  });
  assert.deepEqual(projectSummaryCalls, [{ workspaceId, projectId, userId }]);

  const summaryCall = toolCalls[1];
  assert.ok(summaryCall !== undefined);
  const summaryResult = await summaryCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(summaryResult)), {
    task: {
      id: rootTaskId,
      workspaceId,
      projectId,
      parentTaskId: null,
      title: "Intro",
      description: null,
      statusId: null,
      assigneeUserId: null,
      dueAt: null,
      archivedAt: null,
      updatedAt: timestamp,
    },
    counts: {
      comments: 1,
      attachments: 1,
    },
    recentComments: [],
    recentAttachments: [],
  });
  assert.deepEqual(summaryCalls, [{ workspaceId, projectId, taskId: rootTaskId, userId }]);

  const userSummaryCall = toolCalls[2];
  assert.ok(userSummaryCall !== undefined);
  const userSummaryResult = await userSummaryCall.callback({
    workspaceId,
    userId,
    targetUserId: assigneeUserId,
  });

  assert.deepEqual(JSON.parse(readTextResult(userSummaryResult)), {
    user: {
      userId: assigneeUserId,
      role: "member",
      displayName: "Sam",
      email: null,
      avatarUrl: null,
    },
    counts: {
      assignedTasks: 1,
      openAssignedTasks: 1,
      doneAssignedTasks: 0,
      dueAssignedTasks: 1,
      projectsWithAssignedTasks: 1,
    },
    recentAssignedTasks: [
      {
        id: rootTaskId,
        projectId,
        projectTitle: "Album Release",
        parentTaskId: null,
        title: "Intro",
        statusId,
        statusName: "In progress",
        isDone: false,
        dueAt,
        updatedAt: timestamp,
      },
    ],
  });
  assert.deepEqual(userSummaryCalls, [{ workspaceId, userId, targetUserId: assigneeUserId }]);

  const workspaceSummaryCall = toolCalls[3];
  assert.ok(workspaceSummaryCall !== undefined);
  const workspaceSummaryResult = await workspaceSummaryCall.callback({
    workspaceId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(workspaceSummaryResult)), {
    workspace: {
      id: workspaceId,
      name: "Studio",
      slug: "studio",
      updatedAt: timestamp,
    },
    counts: {
      members: 1,
      projects: 1,
      statuses: 1,
      taskSkills: 1,
    },
    members: [],
    recentProjects: [],
    statuses: [],
    taskSkills: [],
  });
  assert.deepEqual(workspaceSummaryCalls, [{ workspaceId, userId }]);
});

test("registerTaskTools registers task tools", async () => {
  const toolCalls: RegisteredToolCall[] = [];
  const createCalls: CreateTaskRequest[] = [];
  const addSubtasksCalls: AddTaskSubtasksRequest[] = [];
  const updateCalls: UpdateTaskRequest[] = [];
  const moveCalls: MoveTaskRequest[] = [];
  const statusCalls: UpdateTaskStatusRequest[] = [];
  const assigneeCalls: UpdateTaskAssigneeRequest[] = [];
  const dueDateCalls: UpdateTaskDueDateRequest[] = [];
  const archiveCalls: ArchiveTaskRequest[] = [];
  const registrar = createRegistrar(toolCalls);

  registerTaskTools(registrar, {
    create: async (input: unknown): Promise<TaskDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected task create input.");
      }
      createCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        userId: readString(input, "userId"),
        body: {
          title: readString(input, "title"),
        },
      });
      return taskResponse;
    },
    addSubtasks: async (input: unknown): Promise<TaskDetailResponse[]> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected task add subtasks input.");
      }
      addSubtasksCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          subtasks: [
            {
              title: "Record drums",
            },
          ],
        },
      });
      return [taskResponse];
    },
    update: async (input: unknown): Promise<TaskDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected task update input.");
      }
      updateCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          title: readString(input, "title"),
        },
      });
      return taskResponse;
    },
    move: async (input: unknown): Promise<TaskDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected task move input.");
      }
      moveCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          parentTaskId: readNullableString(input, "parentTaskId"),
          position: readString(input, "position"),
        },
      });
      return taskResponse;
    },
    setStatus: async (input: unknown): Promise<TaskDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected task status input.");
      }
      statusCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          statusId: null,
        },
      });
      return taskResponse;
    },
    setAssignee: async (input: unknown): Promise<TaskDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected task assignee input.");
      }
      assigneeCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          assigneeUserId: readNullableString(input, "assigneeUserId"),
        },
      });
      return taskResponse;
    },
    setDueDate: async (input: unknown): Promise<TaskDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected task due date input.");
      }
      dueDateCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
        body: {
          dueAt: readNullableString(input, "dueAt"),
        },
      });
      return taskResponse;
    },
    get: async (input: unknown): Promise<TaskDetailResponse> => {
      assert.deepEqual(input, {
        workspaceId,
        projectId,
        taskId: rootTaskId,
        userId,
      });
      return taskResponse;
    },
    archive: async (input: unknown): Promise<TaskDetailResponse> => {
      if (!isUnknownRecord(input)) {
        throw new Error("Expected task archive input.");
      }
      archiveCalls.push({
        workspaceId: readString(input, "workspaceId"),
        projectId: readString(input, "projectId"),
        taskId: readString(input, "taskId"),
        userId: readString(input, "userId"),
      });
      return {
        ...taskResponse,
        archivedAt: timestamp,
      };
    },
    search: async (input: unknown): Promise<TaskSummaryResponse[]> => {
      assert.deepEqual(input, {
        workspaceId,
        projectId,
        userId,
        query: "intro",
        limit: 1,
      });
      return [taskResponse];
    },
  });

  assert.deepEqual(
    toolCalls.map((call) => call.name),
    [
      "task.create",
      "task.set_status",
      "task.update",
      "task.add_subtasks",
      "task.move",
      "task.set_assignee",
      "task.assign",
      "task.set_due_date",
      "task.get",
      "task.archive",
      "task.search",
    ],
  );
  assert.equal(toolCalls[0]?.config.title, "Create task");
  assert.match(toolCalls[0]?.config.description ?? "", /MUST call skill\.search/u);
  assert.match(toolCalls[0]?.config.description ?? "", /zero suitable skills/u);
  assert.match(toolCalls[0]?.config.description ?? "", /ask the user to choose/u);
  assert.match(toolCalls[0]?.config.description ?? "", /Never invent subtasks/u);
  assert.equal(toolCalls[1]?.config.title, "Set task status");
  assert.equal(toolCalls[2]?.config.title, "Update task");
  assert.equal(toolCalls[3]?.config.title, "Add subtasks");
  assert.equal(toolCalls[4]?.config.title, "Move task");
  assert.equal(toolCalls[5]?.config.title, "Set task assignee");
  assert.equal(toolCalls[6]?.config.title, "Assign task");
  assert.equal(toolCalls[7]?.config.title, "Set task due date");
  assert.equal(toolCalls[8]?.config.title, "Get task");
  assert.equal(toolCalls[9]?.config.title, "Archive task");
  assert.equal(toolCalls[10]?.config.title, "Search tasks");

  const createCall = toolCalls[0];
  assert.ok(createCall !== undefined);
  const createResult = await createCall.callback({
    workspaceId,
    projectId,
    userId,
    title: "Intro",
  });

  assert.deepEqual(JSON.parse(readTextResult(createResult)), taskResponse);
  assert.deepEqual(createCalls, [
    {
      workspaceId,
      projectId,
      userId,
      body: {
        title: "Intro",
      },
    },
  ]);

  const statusCall = toolCalls[1];
  assert.ok(statusCall !== undefined);
  const statusResult = await statusCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    statusId: null,
  });

  assert.deepEqual(JSON.parse(readTextResult(statusResult)), taskResponse);
  assert.deepEqual(statusCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        statusId: null,
      },
    },
  ]);

  const updateCall = toolCalls[2];
  assert.ok(updateCall !== undefined);
  const updateResult = await updateCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    title: "Updated intro",
  });

  assert.deepEqual(JSON.parse(readTextResult(updateResult)), taskResponse);
  assert.deepEqual(updateCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        title: "Updated intro",
      },
    },
  ]);

  const addSubtasksCall = toolCalls[3];
  assert.ok(addSubtasksCall !== undefined);
  const addSubtasksResult = await addSubtasksCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    subtasks: [{ title: "Record drums" }],
  });

  assert.deepEqual(JSON.parse(readTextResult(addSubtasksResult)), [taskResponse]);
  assert.deepEqual(addSubtasksCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        subtasks: [{ title: "Record drums" }],
      },
    },
  ]);

  const moveCall = toolCalls[4];
  assert.ok(moveCall !== undefined);
  const moveResult = await moveCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    parentTaskId: null,
    position: "3000",
  });

  assert.deepEqual(JSON.parse(readTextResult(moveResult)), taskResponse);
  assert.deepEqual(moveCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        parentTaskId: null,
        position: "3000",
      },
    },
  ]);

  const assigneeCall = toolCalls[5];
  assert.ok(assigneeCall !== undefined);
  const assigneeResult = await assigneeCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    assigneeUserId,
  });

  assert.deepEqual(JSON.parse(readTextResult(assigneeResult)), taskResponse);

  const assignCall = toolCalls[6];
  assert.ok(assignCall !== undefined);
  const assignResult = await assignCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    assigneeUserId,
  });

  assert.deepEqual(JSON.parse(readTextResult(assignResult)), taskResponse);
  assert.deepEqual(assigneeCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        assigneeUserId,
      },
    },
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        assigneeUserId,
      },
    },
  ]);

  const dueDateCall = toolCalls[7];
  assert.ok(dueDateCall !== undefined);
  const dueDateResult = await dueDateCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
    dueAt,
  });

  assert.deepEqual(JSON.parse(readTextResult(dueDateResult)), taskResponse);
  assert.deepEqual(dueDateCalls, [
    {
      workspaceId,
      projectId,
      taskId: rootTaskId,
      userId,
      body: {
        dueAt,
      },
    },
  ]);

  const getCall = toolCalls[8];
  assert.ok(getCall !== undefined);
  const getResult = await getCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(getResult)), taskResponse);

  const archiveCall = toolCalls[9];
  assert.ok(archiveCall !== undefined);
  const archiveResult = await archiveCall.callback({
    workspaceId,
    projectId,
    taskId: rootTaskId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(archiveResult)), {
    ...taskResponse,
    archivedAt: timestamp,
  });
  assert.deepEqual(archiveCalls, [{ workspaceId, projectId, taskId: rootTaskId, userId }]);

  const searchCall = toolCalls[10];
  assert.ok(searchCall !== undefined);
  const searchResult = await searchCall.callback({
    workspaceId,
    projectId,
    userId,
    query: "intro",
    limit: 1,
  });

  assert.deepEqual(JSON.parse(readTextResult(searchResult)), [taskResponse]);
});

test("registerTaskSkillApplyTools registers preview and apply tools", async () => {
  const toolCalls: RegisteredToolCall[] = [];
  const backendCalls: TaskSkillApplyRequest[] = [];
  const registrar = createRegistrar(toolCalls);

  registerTaskSkillApplyTools(registrar, {
    search: async (input: unknown): Promise<TaskSkillSummaryResponse[]> => {
      assert.deepEqual(input, {
        workspaceId,
        userId,
        query: "song",
        limit: 1,
      });
      return [taskSkillResponse];
    },
    get: async (input: unknown): Promise<TaskSkillDetailResponse> => {
      assert.deepEqual(input, {
        workspaceId,
        taskSkillId,
        userId,
      });
      return taskSkillDetailResponse;
    },
    create: async (input: unknown): Promise<TaskSkillDetailResponse> => {
      assert.deepEqual(input, {
        workspaceId,
        userId,
        name: "Song",
        description: "Song production template",
        aliases: ["track"],
        definition: {
          subtasks: [{ title: "Lyrics" }],
        },
      });
      return taskSkillDetailResponse;
    },
    clone: async (input: unknown): Promise<TaskSkillDetailResponse> => {
      assert.deepEqual(input, {
        workspaceId,
        taskSkillId,
        userId,
        name: "Song copy",
        description: null,
        aliases: ["copy"],
      });
      return {
        ...taskSkillDetailResponse,
        id: "88888888-8888-4888-8888-888888888888",
        name: "Song copy",
        description: null,
        aliases: ["copy"],
      };
    },
    archive: async (input: unknown): Promise<TaskSkillDetailResponse> => {
      assert.deepEqual(input, {
        workspaceId,
        taskSkillId,
        userId,
      });
      return {
        ...taskSkillDetailResponse,
        archivedAt: timestamp,
      };
    },
    updateMetadata: async (input: unknown): Promise<TaskSkillDetailResponse> => {
      assert.deepEqual(input, {
        workspaceId,
        taskSkillId,
        userId,
        name: "Updated song",
        aliases: ["single"],
      });
      return {
        ...taskSkillDetailResponse,
        name: "Updated song",
        aliases: ["single"],
      };
    },
    updateDefinition: async (input: unknown): Promise<TaskSkillDetailResponse> => {
      assert.deepEqual(input, {
        workspaceId,
        taskSkillId,
        userId,
        definition: {
          subtasks: [{ title: "Arrange" }],
        },
      });
      return taskSkillDetailResponse;
    },
    previewApply: async (input: unknown): Promise<PreviewTaskSkillApplyResponse> => {
      backendCalls.push(readBackendRequestInput(input));
      return previewResponse;
    },
    apply: async (input: unknown): Promise<ApplyTaskSkillResponse> => {
      backendCalls.push(readBackendRequestInput(input));
      return applyResponse;
    },
  });

  assert.deepEqual(
    toolCalls.map((call) => call.name),
    [
      "skill.search",
      "skill.get",
      "skill.create",
      "skill.clone",
      "skill.archive",
      "skill.update_metadata",
      "skill.update_definition",
      "skill.preview_apply",
      "skill.apply",
    ],
  );
  assert.equal(toolCalls[0]?.config.title, "Search task skills");
  assert.match(toolCalls[0]?.config.description ?? "", /mandatory preflight/u);
  assert.match(toolCalls[0]?.config.description ?? "", /several means ask the user/u);
  assert.equal(toolCalls[1]?.config.title, "Get task skill");
  assert.equal(toolCalls[2]?.config.title, "Create task skill");
  assert.equal(toolCalls[3]?.config.title, "Clone task skill");
  assert.equal(toolCalls[4]?.config.title, "Archive task skill");
  assert.equal(toolCalls[5]?.config.title, "Update task skill metadata");
  assert.equal(toolCalls[6]?.config.title, "Update task skill definition");
  assert.equal(toolCalls[7]?.config.title, "Preview task skill application");
  assert.equal(toolCalls[8]?.config.title, "Apply task skill");

  const previewCall = toolCalls[0];
  assert.ok(previewCall !== undefined);
  const searchResult = await previewCall.callback({
    workspaceId,
    userId,
    query: "song",
    limit: 1,
  });

  assert.deepEqual(JSON.parse(readTextResult(searchResult)), [taskSkillResponse]);

  const getCall = toolCalls[1];
  assert.ok(getCall !== undefined);
  const getResult = await getCall.callback({
    workspaceId,
    taskSkillId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(getResult)), taskSkillDetailResponse);

  const createCall = toolCalls[2];
  assert.ok(createCall !== undefined);
  const createResult = await createCall.callback({
    workspaceId,
    userId,
    name: "Song",
    description: "Song production template",
    aliases: ["track"],
    definition: {
      subtasks: [{ title: "Lyrics" }],
    },
  });

  assert.deepEqual(JSON.parse(readTextResult(createResult)), taskSkillDetailResponse);

  const cloneCall = toolCalls[3];
  assert.ok(cloneCall !== undefined);
  const cloneResult = await cloneCall.callback({
    workspaceId,
    taskSkillId,
    userId,
    name: "Song copy",
    description: null,
    aliases: ["copy"],
  });

  assert.deepEqual(JSON.parse(readTextResult(cloneResult)), {
    ...taskSkillDetailResponse,
    id: "88888888-8888-4888-8888-888888888888",
    name: "Song copy",
    description: null,
    aliases: ["copy"],
  });

  const archiveCall = toolCalls[4];
  assert.ok(archiveCall !== undefined);
  const archiveResult = await archiveCall.callback({
    workspaceId,
    taskSkillId,
    userId,
  });

  assert.deepEqual(JSON.parse(readTextResult(archiveResult)), {
    ...taskSkillDetailResponse,
    archivedAt: timestamp,
  });

  const updateMetadataCall = toolCalls[5];
  assert.ok(updateMetadataCall !== undefined);
  const updateMetadataResult = await updateMetadataCall.callback({
    workspaceId,
    taskSkillId,
    userId,
    name: "Updated song",
    aliases: ["single"],
  });

  assert.deepEqual(JSON.parse(readTextResult(updateMetadataResult)), {
    ...taskSkillDetailResponse,
    name: "Updated song",
    aliases: ["single"],
  });

  const updateDefinitionCall = toolCalls[6];
  assert.ok(updateDefinitionCall !== undefined);
  const updateDefinitionResult = await updateDefinitionCall.callback({
    workspaceId,
    taskSkillId,
    userId,
    definition: {
      subtasks: [{ title: "Arrange" }],
    },
  });

  assert.deepEqual(JSON.parse(readTextResult(updateDefinitionResult)), taskSkillDetailResponse);

  const previewApplyCall = toolCalls[7];
  assert.ok(previewApplyCall !== undefined);
  const previewResult = await previewApplyCall.callback(toolInput);

  assert.deepEqual(JSON.parse(readTextResult(previewResult)), previewResponse);
  assert.deepEqual(backendCalls[0], {
    workspaceId,
    taskSkillId,
    userId,
    body: {
      projectId,
      rootTaskTitle: "Intro",
    },
  });

  const applyCall = toolCalls[8];
  assert.ok(applyCall !== undefined);
  const applyResult = await applyCall.callback(toolInput);

  assert.deepEqual(JSON.parse(readTextResult(applyResult)), applyResponse);
});

test("registerConfirmationTools registers confirmation request tools", async () => {
  const toolCalls: RegisteredToolCall[] = [];
  const registrar = createRegistrar(toolCalls);
  const cancelledResponse: ConfirmationRequestDetailResponse = {
    ...confirmationRequestResponse,
    status: "cancelled",
  };
  const confirmedResponse: ConfirmationRequestDetailResponse = {
    ...confirmationRequestResponse,
    status: "confirmed",
  };

  registerConfirmationTools(registrar, {
    listPending: async (input: unknown): Promise<ConfirmationRequestSummaryResponse[]> => {
      assert.deepEqual(input, { workspaceId, userId });
      return [confirmationRequestResponse];
    },
    get: async (input: unknown): Promise<ConfirmationRequestDetailResponse> => {
      assert.deepEqual(input, { workspaceId, confirmationRequestId, userId });
      return confirmationRequestResponse;
    },
    create: async (input: unknown): Promise<ConfirmationRequestDetailResponse> => {
      assert.deepEqual(input, {
        workspaceId,
        userId,
        agentRunId,
        kind: "task_skill.apply",
        preview: {
          rootTaskTitle: "Intro",
        },
        expiresAt: timestamp,
      });
      return confirmationRequestResponse;
    },
    cancel: async (input: unknown): Promise<ConfirmationRequestDetailResponse> => {
      assert.deepEqual(input, { workspaceId, confirmationRequestId, userId });
      return cancelledResponse;
    },
    commit: async (input: unknown): Promise<ConfirmationRequestDetailResponse> => {
      assert.deepEqual(input, { workspaceId, confirmationRequestId, userId });
      return confirmedResponse;
    },
  });

  assert.deepEqual(
    toolCalls.map((call) => call.name),
    [
      "confirmation.list_pending",
      "confirmation.get",
      "confirmation.create",
      "confirmation.cancel",
      "confirmation.commit",
    ],
  );
  assert.equal(toolCalls[0]?.config.title, "List pending confirmations");
  assert.equal(toolCalls[1]?.config.title, "Get confirmation");
  assert.equal(toolCalls[2]?.config.title, "Create confirmation");
  assert.equal(toolCalls[3]?.config.title, "Cancel confirmation");
  assert.equal(toolCalls[4]?.config.title, "Commit confirmation");

  const listCall = toolCalls[0];
  assert.ok(listCall !== undefined);
  assert.deepEqual(JSON.parse(readTextResult(await listCall.callback({ workspaceId, userId }))), [
    confirmationRequestResponse,
  ]);

  const getCall = toolCalls[1];
  assert.ok(getCall !== undefined);
  assert.deepEqual(
    JSON.parse(
      readTextResult(await getCall.callback({ workspaceId, confirmationRequestId, userId })),
    ),
    confirmationRequestResponse,
  );

  const createCall = toolCalls[2];
  assert.ok(createCall !== undefined);
  assert.deepEqual(
    JSON.parse(
      readTextResult(
        await createCall.callback({
          workspaceId,
          userId,
          agentRunId,
          kind: "task_skill.apply",
          preview: {
            rootTaskTitle: "Intro",
          },
          expiresAt: timestamp,
        }),
      ),
    ),
    confirmationRequestResponse,
  );

  const cancelCall = toolCalls[3];
  assert.ok(cancelCall !== undefined);
  assert.deepEqual(
    JSON.parse(
      readTextResult(await cancelCall.callback({ workspaceId, confirmationRequestId, userId })),
    ),
    cancelledResponse,
  );

  const commitCall = toolCalls[4];
  assert.ok(commitCall !== undefined);
  assert.deepEqual(
    JSON.parse(
      readTextResult(await commitCall.callback({ workspaceId, confirmationRequestId, userId })),
    ),
    confirmedResponse,
  );
});

test("createTaskMcpServer returns an MCP server with task skill tools registered", () => {
  const server = createTaskMcpServer({
    backendClient: createBackendClientStub(),
    name: "test-task-mcp",
    version: "1.0.0",
  });

  assert.equal(server.isConnected(), false);
  assert.match(taskMcpServerInstructions, /search for an existing suitable task skill/u);
  assert.match(taskMcpServerInstructions, /create the task without subtasks/u);
  assert.match(taskMcpServerInstructions, /ask the user to choose one/u);
  assert.match(taskMcpServerInstructions, /Never invent subtasks/u);
  assert.match(taskMcpServerInstructions, /Never show user ids/u);
});

test("createTaskMcpServer publishes root task template instructions to MCP clients", async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const server = createTaskMcpServer({
    backendClient: createBackendClientStub(),
    name: "test-task-mcp",
    version: "1.0.0",
  });
  const client = new Client({ name: "test-client", version: "1.0.0" });

  await server.connect(serverTransport);
  await client.connect(clientTransport);

  assert.equal(client.getInstructions(), taskMcpServerInstructions);

  await client.close();
  await server.close();
});

test("MCP advertises and forwards editable task properties without dropping component-only or clearing patches", async () => {
  const scope = { projectId, taskId: rootTaskId, workspaceId, userId };
  const requests: UpdateTaskRequest[] = [];
  const server = createTaskMcpServer({
    backendClient: {
      ...createBackendClientStub(),
      async updateTask(request) {
        requests.push(request);
        return { ...taskResponse, component: request.body.component ?? null };
      },
    },
  });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "test-client", version: "1.0.0" });
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    const update = tools.find((tool) => tool.name === "task.update");
    assert.deepEqual(
      Object.keys(update?.inputSchema.properties ?? {}).sort(),
      [...Object.keys(scope), "title", "description", "component", "labels", "metadata"].sort(),
    );
    for (const patch of [
      { component: "Vocal" },
      { labels: ["Recording"] },
      { component: null, labels: [] },
    ]) {
      const result = await client.callTool({
        name: "task.update",
        arguments: { ...scope, ...patch },
      });
      assert.ok(!result.isError);
      assert.deepEqual(requests.at(-1), { ...scope, body: patch });
    }
    for (const invalid of [{ component: 4 }, { labels: [1] }, { labels: ["  "] }, {}]) {
      const result = await client.callTool({
        name: "task.update",
        arguments: { ...scope, ...invalid },
      });
      assert.equal(result.isError, true);
    }
    assert.equal(requests.length, 3);
  } finally {
    await client.close();
    await server.close();
  }
});

async function withChatProject(
  backend: TaskBackendClient,
  run: (client: Client) => Promise<void>,
  allowWrites = false,
): Promise<void> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const server = createChatProjectServer(
    backend,
    { workspaceId, userId, projectId },
    { allowWrites },
  );
  const client = new Client({ name: "test-chat", version: "1.0.0" });
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    await run(client);
  } finally {
    await client.close();
    await server.close();
  }
}

test("chat project exposes only its pinned read and rejects scope changes", async () => {
  let calls = 0;
  await withChatProject(
    {
      ...createBackendClientStub(),
      listActiveTasks: async () => {
        calls++;
        return [];
      },
    },
    async (client) => {
      const { tools } = await client.listTools();
      assert.deepEqual(
        tools.map((tool) => tool.name),
        ["project_tasks"],
      );
      assert.equal(tools[0]?.annotations?.readOnlyHint, true);
      for (const input of [
        { projectId: rootTaskId },
        { workspaceId },
        { userId },
        { offset: -1 },
        { offset: 0.1 },
      ]) {
        const result = await client.callTool({ name: "project_tasks", arguments: input });
        assert.equal(result.isError, true);
      }
      assert.equal(calls, 0);
    },
  );
});

test("chat project reads past twenty with parent links, statuses, assignees and no private fields", async () => {
  const tasks = Array.from({ length: 101 }, (_, index) => ({
    ...taskResponse,
    id: index === 0 ? rootTaskId : `child-${index}`,
    number: index + 1,
    parentTaskId: index === 0 ? null : rootTaskId,
    title: `Task ${index + 1}`,
    statusId,
    assigneeUserId: userId,
    dueAt,
    description: "internal note",
    metadata: { secret: "private" },
  }));
  await withChatProject(
    {
      ...createBackendClientStub(),
      listWorkspaceMembers: async () => [{ ...workspaceMemberResponse, role: "owner" }],
      listActiveTasks: async (req) => {
        assert.deepEqual(req, { workspaceId, projectId, userId });
        return tasks.slice().reverse();
      },
    },
    async (client) => {
      for (const offset of [0, 100]) {
        const result = CallToolResultSchema.parse(
          await client.callTool({
            name: "project_tasks",
            arguments: offset ? { offset } : {},
          }),
        );
        assert.ok(!result.isError);
        const output: unknown = JSON.parse(readTextResult(result));
        assert.deepEqual(output, {
          project: projectResponse.title,
          total: 101,
          roots: 1,
          nextOffset: offset ? null : 100,
          tasks: tasks.slice(offset, offset + 100).map((task) => ({
            number: task.number,
            parent: task.number === 1 ? null : 1,
            title: task.title,
            status: statusResponse.name,
            done: false,
            assignee: workspaceMemberResponse.displayName,
            due: dueAt,
          })),
        });
      }
    },
  );
});

test("chat project stops sharing when access changes and never returns raw backend errors", async () => {
  const valid: TaskBackendClient = {
    ...createBackendClientStub(),
    listWorkspaceMembers: async () => [{ ...workspaceMemberResponse, role: "owner" }],
  };
  for (const backend of [
    createBackendClientStub(),
    { ...valid, getProject: async () => ({ ...projectDetailResponse, archivedAt: timestamp }) },
    { ...valid, listActiveTasks: async () => [{ ...taskResponse, projectId: rootTaskId }] },
    {
      ...valid,
      getProject: async () => {
        throw new Error("sensitive details");
      },
    },
  ]) {
    await withChatProject(backend, async (client) => {
      const result = await client.callTool({ name: "project_tasks", arguments: {} });
      assert.equal(result.isError, true);
      assert.doesNotMatch(JSON.stringify(result), /sensitive details|Album Release/);
    });
  }
});

const delegatedChatBackend = (): TaskBackendClient => ({
  ...createBackendClientStub(),
  listWorkspaceMembers: async () => [{ ...workspaceMemberResponse, role: "owner" }],
});

test("chat project delegates task creation and narrow edits to the bound owner", async () => {
  const creates: CreateTaskRequest[] = [];
  const edits: Array<
    | UpdateTaskRequest
    | UpdateTaskStatusRequest
    | UpdateTaskAssigneeRequest
    | UpdateTaskDueDateRequest
  > = [];
  const save = async (
    request:
      | UpdateTaskRequest
      | UpdateTaskStatusRequest
      | UpdateTaskAssigneeRequest
      | UpdateTaskDueDateRequest,
  ): Promise<TaskDetailResponse> => {
    edits.push(request);
    return { ...taskResponse, description: "private", metadata: { secret: "private" } };
  };
  await withChatProject(
    {
      ...delegatedChatBackend(),
      createTask: async (request) => {
        creates.push(request);
        return { ...taskResponse, number: 2, title: request.body.title, description: "private" };
      },
      updateTask: save,
      updateTaskStatus: save,
      updateTaskAssignee: save,
      updateTaskDueDate: save,
      listWorkspaceStatuses: async () => [
        statusResponse,
        { ...statusResponse, projectId: rootTaskId, name: "other project status" },
      ],
    },
    async (client) => {
      const names = (await client.listTools()).tools.map((tool) => tool.name);
      assert.deepEqual(names, ["project_tasks", "project_create_task", "project_edit_task"]);
      const report = readTextResult(
        CallToolResultSchema.parse(await client.callTool({ name: "project_tasks", arguments: {} })),
      );
      assert.match(report, /availableStatuses/);
      assert.doesNotMatch(report, /other project status/);
      const created = CallToolResultSchema.parse(
        await client.callTool({
          name: "project_create_task",
          arguments: {
            title: "Child",
            parent: 1,
            status: "In progress",
            assignee: "Alex",
            due: dueAt,
            description: "private",
            component: "Banner",
          },
        }),
      );
      assert.deepEqual(JSON.parse(readTextResult(created)), {
        saved: true,
        number: 2,
        title: "Child",
      });
      assert.deepEqual(creates, [
        {
          workspaceId,
          projectId,
          userId,
          body: {
            title: "Child",
            parentTaskId: rootTaskId,
            statusId,
            assigneeUserId: userId,
            dueAt,
            description: "private",
            component: "Banner",
          },
        },
      ]);
      for (const input of [
        { title: "Edited", description: null, component: "New" },
        { status: "in progress" },
        { assignee: "Alex" },
        { due: dueAt },
        { due: null },
        { assignee: null },
        { status: null },
      ]) {
        const res = CallToolResultSchema.parse(
          await client.callTool({ name: "project_edit_task", arguments: { number: 1, ...input } }),
        );
        assert.ok(!res.isError);
        assert.deepEqual(JSON.parse(readTextResult(res)), {
          saved: true,
          number: 1,
          title: taskResponse.title,
        });
      }
      const bodies = [
        { title: "Edited", description: null, component: "New" },
        { statusId },
        { assigneeUserId: userId },
        { dueAt },
        { dueAt: null },
        { assigneeUserId: null },
        { statusId: null },
      ];
      assert.deepEqual(
        edits,
        bodies.map((body) => ({ workspaceId, userId, projectId, taskId: rootTaskId, body })),
      );
    },
    true,
  );
});

test("chat project never accepts scope overrides, foreign targets, ambiguity or partial edits", async () => {
  let writes = 0;
  const save = async (): Promise<TaskDetailResponse> => {
    writes++;
    return taskResponse;
  };
  await withChatProject(
    {
      ...delegatedChatBackend(),
      createTask: save,
      updateTask: save,
      updateTaskAssignee: save,
      updateTaskStatus: save,
      updateTaskDueDate: save,
      listWorkspaceMembers: async () => [
        { ...workspaceMemberResponse, role: "owner" },
        { ...workspaceMemberResponse, userId: assigneeUserId },
      ],
      listWorkspaceStatuses: async () => [{ ...statusResponse, projectId: rootTaskId }],
    },
    async (client) => {
      for (const args of [
        { projectId },
        { workspaceId },
        { userId },
        { taskId: rootTaskId },
        { metadata: {} },
        { statusId },
        { assigneeUserId },
        { parentTaskId: rootTaskId },
        { archivedAt: timestamp },
        { title: "  " },
        { due: "tomorrow" },
        { assignee: "Alex" },
        { status: statusResponse.name },
      ]) {
        for (const name of ["project_create_task", "project_edit_task"]) {
          const res = await client.callTool({
            name,
            arguments: {
              ...(name === "project_edit_task" ? { number: 1 } : {}),
              title: "Test",
              ...args,
            },
          });
          assert.equal(res.isError, true);
        }
      }
      for (const args of [
        { number: 1 },
        { number: 99, title: "Other" },
        { number: 1, assignee: "Alex" },
        { number: 1, status: statusResponse.name },
        { number: 1, title: "Title", due: null },
        { number: 1, parent: 1 },
      ]) {
        assert.equal(
          (await client.callTool({ name: "project_edit_task", arguments: args })).isError,
          true,
        );
      }
      assert.equal(
        (
          await client.callTool({
            name: "project_create_task",
            arguments: { title: "Other", parent: 99 },
          })
        ).isError,
        true,
      );
      assert.equal(writes, 0);
    },
    true,
  );
});

test("chat writes recheck the owner and project on every request and never echo API errors", async () => {
  let calls = 0;
  let hasAccess = true;
  let archived = false;
  await withChatProject(
    {
      ...delegatedChatBackend(),
      getProject: async () => ({
        ...projectDetailResponse,
        archivedAt: archived ? timestamp : null,
      }),
      listWorkspaceMembers: async () => [
        { ...workspaceMemberResponse, role: hasAccess ? "owner" : "member" },
      ],
      createTask: async () => {
        calls++;
        throw new Error("private backend details");
      },
      updateTask: async () => {
        calls++;
        return taskResponse;
      },
    },
    async (client) => {
      const create = { name: "project_create_task", arguments: { title: "New" } };
      const edit = { name: "project_edit_task", arguments: { number: 1, title: "New" } };
      assert.equal((await client.callTool(edit)).isError, undefined);
      const failed = CallToolResultSchema.parse(await client.callTool(create));
      assert.equal(failed.isError, true);
      assert.doesNotMatch(readTextResult(failed), /private backend details/);
      hasAccess = false;
      for (const req of [create, edit]) assert.equal((await client.callTool(req)).isError, true);
      hasAccess = true;
      archived = true;
      for (const req of [create, edit]) assert.equal((await client.callTool(req)).isError, true);
      assert.equal(calls, 2);
    },
    true,
  );
});

type RegisteredToolCall = {
  name: string;
  config: Parameters<TaskMcpToolRegistrar["registerTool"]>[1];
  callback: Parameters<TaskMcpToolRegistrar["registerTool"]>[2];
};

function createRegistrar(calls: RegisteredToolCall[]): TaskMcpToolRegistrar {
  return {
    registerTool: (name, config, callback): unknown => {
      calls.push({ name, config, callback });
      return undefined;
    },
  };
}

function createBackendClientStub(): TaskBackendClient {
  return {
    listWorkspaces: async (): Promise<WorkspaceSummaryResponse[]> => [workspaceResponse],
    getWorkspace: async (): Promise<WorkspaceDetailResponse> => workspaceDetailResponse,
    listWorkspaceMembers: async (): Promise<WorkspaceMemberResponse[]> => [workspaceMemberResponse],
    listWorkspaceStatuses: async (): Promise<WorkspaceStatusResponse[]> => [statusResponse],
    listPendingConfirmationRequests: async (): Promise<ConfirmationRequestSummaryResponse[]> => [
      confirmationRequestResponse,
    ],
    getConfirmationRequest: async (): Promise<ConfirmationRequestDetailResponse> =>
      confirmationRequestResponse,
    createConfirmationRequest: async (): Promise<ConfirmationRequestDetailResponse> =>
      confirmationRequestResponse,
    cancelConfirmationRequest: async (): Promise<ConfirmationRequestDetailResponse> => ({
      ...confirmationRequestResponse,
      status: "cancelled",
    }),
    confirmConfirmationRequest: async (): Promise<ConfirmationRequestDetailResponse> => ({
      ...confirmationRequestResponse,
      status: "confirmed",
    }),
    listTaskSkills: async (): Promise<TaskSkillSummaryResponse[]> => [taskSkillResponse],
    getTaskSkill: async (): Promise<TaskSkillDetailResponse> => taskSkillDetailResponse,
    createTaskSkill: async (): Promise<TaskSkillDetailResponse> => taskSkillDetailResponse,
    cloneTaskSkill: async (): Promise<TaskSkillDetailResponse> => ({
      ...taskSkillDetailResponse,
      id: "88888888-8888-4888-8888-888888888888",
      name: "Song copy",
    }),
    archiveTaskSkill: async (): Promise<TaskSkillDetailResponse> => ({
      ...taskSkillDetailResponse,
      archivedAt: timestamp,
    }),
    updateTaskSkillMetadata: async (): Promise<TaskSkillDetailResponse> => taskSkillDetailResponse,
    updateTaskSkillDefinition: async (): Promise<TaskSkillDetailResponse> =>
      taskSkillDetailResponse,
    listTaskComments: async (): Promise<TaskCommentResponse[]> => [commentResponse],
    createTaskComment: async (): Promise<TaskCommentResponse> => commentResponse,
    listTaskAttachments: async (): Promise<TaskAttachmentResponse[]> => [attachmentResponse],
    createTaskLinkAttachment: async (): Promise<TaskAttachmentResponse> => attachmentResponse,
    createTaskFileAttachment: async (): Promise<TaskAttachmentResponse> => attachmentResponse,
    createTaskTelegramFileAttachment: async (): Promise<TaskAttachmentResponse> =>
      attachmentResponse,
    archiveProject: async (): Promise<never> => {
      throw new Error("Not implemented.");
    },
    updateProject: async (): Promise<never> => {
      throw new Error("Not implemented.");
    },
    createProject: async (): Promise<ProjectDetailResponse> => projectDetailResponse,
    getProject: async (): Promise<ProjectDetailResponse> => projectDetailResponse,
    listActiveProjects: async (): Promise<ProjectSummaryResponse[]> => [projectResponse],
    listActiveTasks: async (): Promise<TaskSummaryResponse[]> => [taskResponse],
    getTask: async (): Promise<TaskDetailResponse> => taskResponse,
    createTask: async (): Promise<TaskDetailResponse> => taskResponse,
    addTaskSubtasks: async (): Promise<TaskDetailResponse[]> => [taskResponse],
    updateTask: async (): Promise<TaskDetailResponse> => taskResponse,
    moveTask: async (): Promise<TaskDetailResponse> => taskResponse,
    updateTaskStatus: async (): Promise<TaskDetailResponse> => ({
      ...taskResponse,
      statusId,
    }),
    updateTaskAssignee: async (): Promise<TaskDetailResponse> => ({
      ...taskResponse,
      assigneeUserId,
    }),
    updateTaskDueDate: async (): Promise<TaskDetailResponse> => ({
      ...taskResponse,
      dueAt,
    }),
    previewTaskSkillApply: async (): Promise<PreviewTaskSkillApplyResponse> => previewResponse,
    archiveTask: async (): Promise<never> => {
      throw new Error("Not implemented.");
    },
    applyTaskSkill: async (): Promise<ApplyTaskSkillResponse> => applyResponse,
  };
}

function readBackendRequestInput(input: unknown): TaskSkillApplyRequest {
  if (!isUnknownRecord(input)) {
    throw new Error("Expected object input.");
  }

  const workspaceIdValue = readString(input, "workspaceId");
  const taskSkillIdValue = readString(input, "taskSkillId");
  const userIdValue = readString(input, "userId");
  const projectIdValue = readString(input, "projectId");
  const rootTaskTitleValue = readString(input, "rootTaskTitle");

  return {
    workspaceId: workspaceIdValue,
    taskSkillId: taskSkillIdValue,
    userId: userIdValue,
    body: {
      projectId: projectIdValue,
      rootTaskTitle: rootTaskTitleValue,
    },
  };
}

function isUnknownRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

function readString(input: Record<string, unknown>, propertyName: string): string {
  const value = input[propertyName];

  if (typeof value !== "string") {
    throw new Error(`${propertyName} must be a string.`);
  }

  return value;
}

function readNullableString(input: Record<string, unknown>, propertyName: string): string | null {
  const value = input[propertyName];

  if (value === null || typeof value === "string") {
    return value;
  }

  throw new Error(`${propertyName} must be a string or null.`);
}

function readTextResult(result: CallToolResult): string {
  const content = result.content[0];

  if (content?.type !== "text") {
    throw new Error("Expected text content.");
  }

  return content.text;
}
