import type { SavedView } from "@task/api-client";
import { issueIdentifier, issueTitleSlug } from "./issue-url.ts";

function segment(value: string): string {
  return encodeURIComponent(value);
}

import type { WorkspacePage } from "@task/ui";

export type { WorkspacePage } from "@task/ui";
export type WorkspaceNavigationProject = Readonly<{
  id: string;
  key: string;
  slug: string;
}>;

export type WorkspaceNavigationView = Readonly<{
  id: string;
  projectId?: string | null;
  isDefault?: boolean;
  settings?: Readonly<{ filters?: ReadonlyArray<SavedView["settings"]["filters"][number]> }>;
  slug: string;
}>;

export type WorkspaceNavigationData = Readonly<{
  projects: readonly WorkspaceNavigationProject[];
  views: readonly WorkspaceNavigationView[];
  workspace: Readonly<{ id: string; slug: string }>;
}>;

const legacyWorkspacePages: Readonly<Record<string, WorkspacePage>> = {
  "/agent": "agent",
  "/agent-history": "agent-history",
  "/confirmations": "notifications",
  "/dashboard": "agent",
  "/kanban": "kanban",
  "/matrix": "views",
  "/my-tasks": "views",
  "/notifications": "notifications",
  "/projects": "projects",
  "/settings": "settings",
  "/settings/members": "settings/members",
  "/settings/profile": "settings/profile",
  "/settings/integrations": "settings/integrations",
  "/table": "views",
  "/templates": "templates",
  "/views": "views",
};

export function workspacePageHref(
  workspaceSlug: string,
  page: WorkspacePage,
  options: Readonly<{ projectSlug?: string | null; skillId?: string | null }> = {},
): string {
  const parameters = new URLSearchParams();
  if (options.projectSlug !== undefined && options.projectSlug !== null) {
    parameters.set("project", options.projectSlug);
  }
  if (page === "templates" && options.skillId !== undefined && options.skillId !== null) {
    parameters.set("skill", options.skillId);
  }
  const query = parameters.toString();
  const pathname = `/w/${segment(workspaceSlug)}/${page}`;
  return query.length === 0 ? pathname : `${pathname}?${query}`;
}

export function workspacePageSupportsProject(page: WorkspacePage): boolean {
  return page === "agent" || page === "kanban" || page === "templates" || page === "views";
}

export function workspacePageFromPath(pathname: string): WorkspacePage | null {
  const legacyPage = legacyWorkspacePages[pathname];
  if (legacyPage !== undefined) return legacyPage;
  const match = pathname.match(/^\/w\/[^/]+\/(.+)$/);
  const candidate = match?.[1];
  return candidate !== undefined && isWorkspacePage(candidate) ? candidate : null;
}

export function resolveWorkspaceRouteProject(
  pathname: string,
  queryProject: string | null,
  storedProjectId: string | null,
  projects: readonly WorkspaceNavigationProject[],
  views: readonly WorkspaceNavigationView[],
): WorkspaceNavigationProject | undefined {
  const projectId = pathname.match(/^\/projects\/([^/]+)$/)?.[1];
  const projectSlug = pathname.match(/^\/w\/[^/]+\/project\/([^/]+)$/)?.[1];
  const directProject = projects.find(
    (project) => project.id === projectId || project.slug === decodeSegment(projectSlug),
  );
  if (directProject !== undefined) return directProject;

  const viewSlug = pathname.match(/^\/w\/[^/]+\/view\/([^/]+)$/)?.[1];
  const view = views.find((item) => item.slug === decodeSegment(viewSlug));
  const viewProjectId = view === undefined ? null : savedViewProjectId(view);
  const viewProject = projects.find((project) => project.id === viewProjectId);
  if (viewProject !== undefined) return viewProject;

  const issueProjectKey = pathname
    .match(/^(?:\/w\/[^/]+)?\/issue\/([a-z][a-z0-9]{1,7})-\d+/i)?.[1]
    ?.toUpperCase();
  const issueProject = projects.find((project) => project.key === issueProjectKey);
  if (issueProject !== undefined) return issueProject;

  const queryProjectMatch = projects.find(
    (project) => project.id === queryProject || project.slug === queryProject,
  );
  if (queryProjectMatch !== undefined) return queryProjectMatch;
  if (pathname.startsWith("/w/")) return undefined;
  return projects.find((project) => project.id === storedProjectId) ?? projects.at(0);
}

export function canonicalWorkspaceRoute(
  pathname: string,
  query: Readonly<{
    project: string | null;
    skill: string | null;
    view: string | null;
  }>,
  data: WorkspaceNavigationData,
  storedProjectId: string | null,
): string | null {
  const canonicalWorkspaceMatch = pathname.match(/^\/w\/([^/]+)(\/.*)$/);
  const canonicalWorkspaceSegment = canonicalWorkspaceMatch?.[1];
  const canonicalWorkspaceSelector = decodeSegment(canonicalWorkspaceSegment);
  if (
    canonicalWorkspaceSelector !== undefined &&
    canonicalWorkspaceSelector !== data.workspace.id &&
    canonicalWorkspaceSelector !== data.workspace.slug
  ) {
    return null;
  }
  if (
    canonicalWorkspaceSelector === data.workspace.id &&
    /^\/w\/[^/]+\/(?:issue|project|view)\//.test(pathname)
  ) {
    return `/w/${segment(data.workspace.slug)}${canonicalWorkspaceMatch?.[2] ?? ""}`;
  }

  if (/^\/w\/[^/]+\/(?:issue|project|view)\//.test(pathname)) return null;

  const legacyProjectId = pathname.match(/^\/projects\/([^/]+)$/)?.[1];
  if (legacyProjectId !== undefined) {
    const project = data.projects.find((item) => item.id === decodeSegment(legacyProjectId));
    return project === undefined
      ? workspacePageHref(data.workspace.slug, "projects")
      : workspaceProjectHref(data.workspace.slug, project.slug);
  }

  if (pathname.startsWith("/issue/")) {
    return `/w/${segment(data.workspace.slug)}${pathname}`;
  }

  const page = workspacePageFromPath(pathname);
  if (page === null) return null;
  if (page === "views") {
    const requestedView = data.views.find((view) => view.id === query.view);
    const firstView = requestedView ?? defaultWorkspaceView(data.views);
    if (firstView !== undefined && (pathname === "/views" || pathname.endsWith("/views"))) {
      return workspaceViewHref(data.workspace.slug, firstView.slug);
    }
  }

  const selectedProject = resolveWorkspaceRouteProject(
    pathname,
    query.project,
    storedProjectId,
    data.projects,
    data.views,
  );
  const desiredHref = workspacePageHref(data.workspace.slug, page, {
    projectSlug:
      workspacePageSupportsProject(page) && selectedProject !== undefined
        ? selectedProject.slug
        : null,
    skillId: query.skill,
  });
  const currentQuery = new URLSearchParams();
  if (query.project !== null) currentQuery.set("project", query.project);
  if (page === "templates" && query.skill !== null) currentQuery.set("skill", query.skill);
  const currentParameters = currentQuery.toString();
  const currentHref =
    currentParameters.length === 0 ? pathname : `${pathname}?${currentParameters}`;
  return desiredHref === currentHref ? null : desiredHref;
}

export function savedViewProjectId(view: WorkspaceNavigationView): string | null {
  const id =
    view.projectId ??
    view.settings?.filters?.find((filter) => filter.field === "project" && filter.operator === "is")
      ?.value ??
    null;
  return id === "none" ? null : id;
}

export function defaultWorkspaceView<T extends WorkspaceNavigationView>(
  views: readonly T[],
): T | undefined {
  return views.find((view) => view.isDefault && savedViewProjectId(view) === null) ?? views.at(0);
}

export function projectTaskViewHref(
  workspaceSlug: string,
  project: WorkspaceNavigationProject,
  views: readonly WorkspaceNavigationView[],
): string {
  const projectViews = views.filter((candidate) => savedViewProjectId(candidate) === project.id);
  const view = projectViews.find((candidate) => candidate.isDefault) ?? projectViews.at(0);
  return view === undefined
    ? workspacePageHref(workspaceSlug, "kanban", { projectSlug: project.slug })
    : workspaceViewHref(workspaceSlug, view.slug);
}

export function workspaceProjectHref(workspaceSlug: string, projectSlug: string): string {
  return `/w/${segment(workspaceSlug)}/project/${segment(projectSlug)}`;
}

export function workspaceViewHref(workspaceSlug: string, viewSlug: string): string {
  return `/w/${segment(workspaceSlug)}/view/${segment(viewSlug)}`;
}

export function workspaceTelegramChatSettingsHref(
  workspaceSlug: string,
  connectionId: string,
): string {
  return `/w/${segment(workspaceSlug)}/settings/integrations/telegram/${segment(connectionId)}`;
}

export function workspaceIssueHref(
  workspaceSlug: string,
  projectKey: string,
  number: number,
  title: string,
): string {
  return `/w/${segment(workspaceSlug)}/issue/${segment(issueIdentifier(projectKey, number))}/${segment(issueTitleSlug(title))}`;
}

function isWorkspacePage(value: string): value is WorkspacePage {
  return (
    value === "agent" ||
    value === "agent-history" ||
    value === "kanban" ||
    value === "notifications" ||
    value === "projects" ||
    value === "settings" ||
    value === "settings/members" ||
    value === "settings/profile" ||
    value === "settings/integrations" ||
    value === "templates" ||
    value === "views"
  );
}

function decodeSegment(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
