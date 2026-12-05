import type {
  IntegrationCatalogItem,
  ProjectSummary,
  SavedView,
  TaskActivityEvent,
  TaskSkillDetail,
  TaskSummary,
  TelegramBrowserConnectPreview,
  WorkspaceBootstrap,
  WorkspaceInvitation,
  WorkspaceMember,
  WorkspaceStatus,
} from "@task/api-client";
import { defaultSettings } from "../src/pages/SavedViewsScreen/config.js";

const timestamp = "2025-01-08T12:30:00.000Z";
export const member = {
  id: "member-alex",
  userId: "alex",
  workspaceId: "studio",
  displayName: "Alex Morgan",
  email: "alex@example.com",
  role: "member",
  createdAt: timestamp,
  updatedAt: timestamp,
} satisfies WorkspaceMember;
export const invitation = {
  id: "invite-1",
  workspaceId: "studio",
  email: "designer@example.com",
  role: "member",
  status: "pending",
  createdAt: timestamp,
  expiresAt: "2025-02-08T12:30:00.000Z",
} satisfies WorkspaceInvitation;
export const project = {
  id: "app",
  workspaceId: "studio",
  key: "APP",
  slug: "web-app",
  title: "Web app",
  createdByUserId: "alex",
  createdAt: timestamp,
  updatedAt: timestamp,
} satisfies ProjectSummary;
export const template = {
  id: "release",
  workspaceId: "studio",
  name: "Release checklist",
  description: "Ship a reviewed change.",
  aliases: ["release"],
  createdByUserId: "alex",
  createdAt: timestamp,
  updatedAt: timestamp,
  versions: [
    {
      id: "version-1",
      workspaceId: "studio",
      taskSkillId: "release",
      version: 1,
      definition: { subtasks: [{ title: "Review changes", labels: ["review"] }] },
      createdByUserId: "alex",
      createdAt: timestamp,
    },
  ],
} satisfies TaskSkillDetail;
export const chatPreview = {
  mode: "connect_chat",
  chatTitle: "Design team",
  expiresAt: timestamp,
  workspace: null,
  workspaces: [{ id: "studio", name: "Studio", slug: "studio" }],
} satisfies TelegramBrowserConnectPreview;

export const status = {
  id: "todo",
  workspaceId: "studio",
  projectId: project.id,
  name: "Backlog",
  color: "#4767cd",
  position: "1000",
  isDone: false,
  createdAt: timestamp,
  updatedAt: timestamp,
} satisfies WorkspaceStatus;
export const task = {
  id: "issue-12",
  number: 12,
  projectId: project.id,
  workspaceId: "studio",
  title: "Review navigation",
  description: "Check the sidebar on a small display.",
  position: "1000",
  createdByUserId: member.userId,
  metadata: { labels: ["design"] },
  statusId: status.id,
  createdAt: timestamp,
  updatedAt: timestamp,
} satisfies TaskSummary;
export const view = {
  id: "review",
  workspaceId: "studio",
  userId: member.userId,
  name: "Review queue",
  slug: "review-queue",
  visibility: "private",
  system: false,
  isDefault: false,
  layout: "list",
  settings: defaultSettings,
  createdAt: timestamp,
  updatedAt: timestamp,
} satisfies SavedView;
export const workspace = {
  id: "studio",
  slug: "studio",
  name: "Studio",
  members: [member],
  description: null,
  createdAt: timestamp,
  updatedAt: timestamp,
};
export const bootstrap = {
  workspace,
  currentMember: member,
  availableWorkspaces: [workspace],
  myTasks: { items: [], page: 1, pageSize: 25, total: 0 },
  projects: [project],
  statuses: [status],
  taskSkills: [template],
  confirmations: [],
  agentRuns: [],
  projectData: [
    {
      projectId: project.id,
      projectTitle: project.title,
      projectKey: project.key,
      projectless: false,
      tasks: [task],
      table: { items: [task], page: 1, pageSize: 25, total: 1 },
      matrix: { columns: [task], stages: [], cells: [] },
    },
  ],
  views: [view],
} satisfies WorkspaceBootstrap;
export const activity = {
  id: "event-1",
  entityId: task.id,
  entityType: "task",
  actorUserId: member.userId,
  eventType: "task.created",
  payload: {},
  createdAt: timestamp,
} satisfies TaskActivityEvent;
export const integration = {
  pluginKey: "telegram",
  pluginVersion: "1",
  name: "Telegram",
  description: "Connect a team chat.",
  iconKey: "telegram",
  authKind: "bot_token",
  requiredScopes: [],
  capabilityKinds: ["conversation_ingress"],
  installation: null,
  connections: [],
  health: null,
} satisfies IntegrationCatalogItem;
