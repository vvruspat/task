import type {
  SavedView,
  WorkspaceBootstrap,
  WorkspaceMember,
  WorkspaceStatus,
} from "@task/api-client";
import type { TaskWithProject } from "../src/pages/SavedViewsScreen/types.js";
import { bootstrap, member, project, status, task, view, workspace } from "./fixtures.js";

const albumProject = { ...project, id: "descent", slug: "descent", key: "DES", title: "Descent" };
const members: WorkspaceMember[] = [
  { ...member, displayName: "Alex Kim", role: "owner" },
  { ...member, id: "member-c", userId: "composer", displayName: "Composer" },
  { ...member, id: "member-jt", userId: "jules", displayName: "Jules Taylor" },
];
const statuses: WorkspaceStatus[] = [
  { id: "planned", name: "Planned", color: "#8991a1" },
  { id: "progress", name: "In progress", color: "#e99a19" },
  { id: "review", name: "In review", color: "#a168e3" },
  { id: "done", name: "Done", color: "#45b86d" },
].map((item, i) => ({
  ...status,
  ...item,
  projectId: albumProject.id,
  position: String(i * 1000),
  isDone: item.id === "done",
}));
const tracks = [
  "Intro",
  "Descent",
  "Vessel",
  "Together",
  "Blind Fear",
  "Hero",
  "Breaking Through",
  "Crown of Ash",
  "The Mirror Throne",
];
const done = "done",
  planned = "planned",
  progress = "progress",
  review = "review";
const stages = [
  ["Make", "Song", "Compose", "composer", [done, done, done, done, done, done, done, done, done]],
  [
    "Make",
    "Vocal",
    "Make Vocal",
    "alex",
    [null, progress, progress, progress, progress, review, progress, progress, progress],
  ],
  [
    "Make",
    "Lyrics",
    "Make Lyrics",
    "alex",
    [null, progress, progress, progress, progress, review, progress, progress, progress],
  ],
  [
    "Record",
    "Vocal",
    "Record Vocal",
    "alex",
    [null, done, done, done, done, planned, done, done, done],
  ],
  [
    "Mix",
    "Song",
    "Mastering",
    "composer",
    [done, done, done, done, planned, null, planned, planned, planned],
  ],
  [
    "Mix",
    "Vocal",
    "Mix Vocal",
    "alex",
    [null, progress, progress, progress, review, null, review, planned, planned],
  ],
  [
    "Mix",
    "Instrumental",
    "Mix Instrumental",
    "composer",
    [done, done, done, done, done, done, done, done, done],
  ],
  [
    "Design",
    null,
    "Make cover",
    "jules",
    [null, review, planned, review, planned, planned, planned, planned, planned],
  ],
] as const;
const albumTask = {
  ...task,
  projectId: albumProject.id,
  projectTitle: albumProject.title,
  projectKey: albumProject.key,
  metadata: {},
  description: null,
};
export const albumTasks: TaskWithProject[] = tracks.flatMap((track, i) => {
  const parent = {
    ...albumTask,
    id: "track-" + i,
    title: String(i).padStart(2, "0") + ". " + track,
    number: i + 1,
    position: String(i * 1000),
    statusId: "planned",
  };
  const children = stages.flatMap(([label, component, title, assigneeUserId, states], j) => {
    const statusId = states[i];
    if (statusId == null) return [];
    const number = 10 + i * stages.length + j;
    return [
      {
        ...albumTask,
        id: "issue-" + number,
        number,
        position: String(j * 1000),
        parentTaskId: parent.id,
        title,
        component,
        metadata: { labels: [label] },
        assigneeUserId,
        statusId,
        commentCount: i === 1 && j === 4 ? 1 : 0,
      },
    ];
  });
  return [parent, ...children];
});
export const albumView: SavedView = {
  ...view,
  id: "album-matrix",
  slug: "album-matrix",
  visibility: "workspace",
  name: "Descent",
  description: "Album production",
  layout: "matrix",
  settings: {
    ...view.settings,
    filters: [{ field: "project", operator: "is", value: albumProject.id }],
    matrixRowGrouping: "label",
    matrixSubGrouping: "component",
    matrixGroupOrder: {
      label: ["make", "record", "mix", "design"],
      component: ["song", "vocal", "lyrics", "instrumental"],
    },
  },
};
export const albumViews: SavedView[] = [
  {
    ...albumView,
    id: "my-issues",
    slug: "my-issues",
    name: "My issues",
    layout: "list",
    settings: {
      ...view.settings,
      filters: [{ field: "assignee", operator: "is", value: member.userId }],
    },
  },
  albumView,
  {
    ...albumView,
    id: "album-board",
    slug: "album-board",
    name: "Descent board",
    layout: "board",
    settings: { ...view.settings, grouping: "status" },
  },
];
export function albumWorkspace(tasks: TaskWithProject[], views: SavedView[]): WorkspaceBootstrap {
  const studio = { ...workspace, name: "Chronolegion", members };
  return {
    ...bootstrap,
    workspace: studio,
    currentMember: members[0] ?? member,
    availableWorkspaces: [studio],
    projects: [albumProject],
    statuses,
    views,
    projectData: [
      {
        projectId: albumProject.id,
        projectTitle: albumProject.title,
        projectKey: albumProject.key,
        projectless: false,
        tasks,
        table: { items: tasks, total: tasks.length, page: 1, pageSize: 100 },
        matrix: {
          stages: [],
          cells: [],
          columns: tasks.filter((item) => item.parentTaskId == null),
        },
      },
    ],
  };
}
