import type {
  AgentRunSummary,
  ConfirmationRequestSummary,
  MyTasksPage,
  ProjectMatrix,
  ProjectSummary,
  SavedView,
  TaskSkillSummary,
  TaskSummary,
  TaskTablePage,
  WorkspaceDetail,
  WorkspaceMember,
  WorkspaceStatus,
  WorkspaceSummary,
} from "./client.js";

export type WorkspaceBootstrap = {
  availableWorkspaces: WorkspaceSummary[];
  currentMember: WorkspaceMember;
  myTasks: MyTasksPage;
  projects: ProjectSummary[];
  leftProjects?: ProjectSummary[];
  statuses: WorkspaceStatus[];
  taskSkills: TaskSkillSummary[];
  confirmations: ConfirmationRequestSummary[];
  agentRuns: AgentRunSummary[];
  workspace: WorkspaceDetail;
  projectData: ProjectData[];
  views: SavedView[];
};

export type ProjectData = {
  matrix: ProjectMatrix;
  projectId: string;
  projectKey: string;
  projectTitle: string;
  projectless: boolean;
  table: TaskTablePage;
  tasks: TaskSummary[];
};
