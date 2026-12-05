"use client";

import {
  LoadingPanel,
  WorkspaceLoading,
  WorkspaceNavigation,
  workspaceNavigationPages,
} from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  resetNotificationData,
  useNotificationsController,
  useNotificationUnreadCount,
} from "../lib/use-notifications";
import {
  notifyWorkspaceDataChanged,
  resetWorkspaceData,
  useWorkspaceDataController,
} from "../lib/use-workspace-data";
import { buildWorkspaceBreadcrumbs } from "../lib/workspace-breadcrumbs";
import { canLeaveWorkspace, canManageWorkspaceSettings } from "../lib/workspace-contracts";
import { useWorkspaceOverlayStore } from "../lib/workspace-overlay-store";
import { useWorkspaceSelectionStore } from "../lib/workspace-selection-store";
import {
  canonicalWorkspaceRoute,
  defaultWorkspaceView,
  resolveWorkspaceRouteProject,
  workspacePageFromPath,
  workspacePageHref,
  workspacePageSupportsProject,
  workspaceViewHref,
} from "../lib/workspace-url";
import { WorkspaceOnboarding } from "./workspace-onboarding";

const sidebarCompactStorageKey = "task:sidebar-compact";
const AgentDrawer = dynamic(() => import("./agent-chat").then((module) => module.AgentDrawer), {
  ssr: false,
});
const CreateDialog = dynamic(
  () => import("./create-dialog").then((module) => module.CreateDialog),
  { ssr: false },
);
const WorkspaceCreateDialog = dynamic(
  () => import("./workspace-create-dialog").then((module) => module.WorkspaceCreateDialog),
  { ssr: false },
);
const WorkspaceLeaveDialog = dynamic(
  () => import("./workspace-leave-dialog").then((module) => module.WorkspaceLeaveDialog),
  { ssr: false },
);

export function WorkspaceShell({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  const { t } = useI18n();
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [workspaceCreateOpen, setWorkspaceCreateOpen] = useState(false);
  const [workspaceLeaveOpen, setWorkspaceLeaveOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const workspaceState = useWorkspaceDataController();
  const workspaceData = workspaceState.data;
  const workspace = workspaceData?.workspace;
  const currentMember = workspaceData?.currentMember;
  const canManageSettings =
    currentMember !== undefined && canManageWorkspaceSettings(currentMember.role);
  const selectedProjectId = useWorkspaceSelectionStore((state) => state.selectedProjectId);
  const setSelectedProjectId = useWorkspaceSelectionStore((state) => state.setSelectedProjectId);
  const setSelectedWorkspaceId = useWorkspaceSelectionStore(
    (state) => state.setSelectedWorkspaceId,
  );
  const selectedProject =
    workspaceData === null
      ? undefined
      : resolveWorkspaceRouteProject(
          pathname,
          searchParams.get("project"),
          selectedProjectId,
          workspaceData.projects,
          workspaceData.views,
        );
  const canonicalHref =
    workspaceData === null
      ? null
      : canonicalWorkspaceRoute(
          pathname,
          {
            project: searchParams.get("project"),
            skill: searchParams.get("skill"),
            view: searchParams.get("view"),
          },
          workspaceData,
          selectedProjectId,
        );
  const activePage = workspacePageFromPath(pathname);
  const telegramChatSettingsActive = /^\/w\/[^/]+\/settings\/integrations\/telegram\/[^/]+$/u.test(
    pathname,
  );
  const settingsActive =
    (activePage?.startsWith("settings") ?? false) || telegramChatSettingsActive;
  const setAgentOpen = useWorkspaceOverlayStore((state) => state.setAgentOpen);
  const agentOpen = useWorkspaceOverlayStore((state) => state.agentOpen);
  const setCreateOpen = useWorkspaceOverlayStore((state) => state.setCreateOpen);
  const createOpen = useWorkspaceOverlayStore((state) => state.createOpen);
  const setCreateViewOpen = useWorkspaceOverlayStore((state) => state.setCreateViewOpen);
  const notificationUnreadCount = useNotificationUnreadCount(workspace?.id ?? null);
  useNotificationsController(
    workspace?.id ?? null,
    activePage === "notifications",
    t("notifications.loadError"),
  );
  const routeViewSlug = pathname.match(/^\/w\/[^/]+\/view\/([^/]+)$/)?.[1];
  const selectedViewId =
    searchParams.get("view") ??
    (pathname === "/views" ? defaultWorkspaceView(workspaceData?.views ?? [])?.id : null);
  const breadcrumbs = buildWorkspaceBreadcrumbs(pathname, workspaceData, t);
  useEffect(() => {
    setSidebarCompact(window.localStorage.getItem(sidebarCompactStorageKey) === "true");
  }, []);
  useEffect(() => {
    if (settingsActive) setSettingsOpen(true);
  }, [settingsActive]);
  useEffect(() => {
    const routeProjectId = selectedProject?.id ?? null;
    if (pathname.startsWith("/w/") && routeProjectId !== selectedProjectId) {
      setSelectedProjectId(routeProjectId);
      return;
    }
    if (selectedProject !== undefined && selectedProject.id !== selectedProjectId) {
      setSelectedProjectId(selectedProject.id);
    }
  }, [pathname, selectedProject, selectedProjectId, setSelectedProjectId]);
  useEffect(() => {
    if (canonicalHref !== null) router.replace(canonicalHref);
  }, [canonicalHref, router]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setAgentOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setAgentOpen]);
  const toggleSidebar = (): void => {
    setSidebarCompact((current) => {
      const next = !current;
      window.localStorage.setItem(sidebarCompactStorageKey, String(next));
      return next;
    });
  };
  const logout = async (): Promise<void> => {
    await fetch("/api/auth/logout", { method: "POST" });
    resetWorkspaceData();
    resetNotificationData();
    setSelectedWorkspaceId(null);
    setSelectedProjectId(null);
    router.replace("/login");
    router.refresh();
  };
  if (workspaceState.loading && workspaceData === null) return <WorkspaceShellSkeleton />;
  if (workspaceState.requiresWorkspace) {
    return <WorkspaceOnboarding refresh={workspaceState.refresh} />;
  }
  return (
    <WorkspaceNavigation
      overlays={
        <>
          {agentOpen && <AgentDrawer />}
          {createOpen && <CreateDialog />}
          {workspaceCreateOpen && (
            <WorkspaceCreateDialog
              open
              onOpenChange={setWorkspaceCreateOpen}
              onCreated={(createdWorkspace) =>
                changeWorkspace(
                  createdWorkspace,
                  router,
                  setSelectedWorkspaceId,
                  setSelectedProjectId,
                )
              }
            />
          )}
          {workspaceLeaveOpen && workspace !== undefined && currentMember !== undefined && (
            <WorkspaceLeaveDialog
              memberId={currentMember.id}
              open
              workspaceId={workspace.id}
              workspaceName={workspace.name}
              onOpenChange={setWorkspaceLeaveOpen}
              onLeft={() => {
                const nextWorkspace = workspaceData?.availableWorkspaces.find(
                  (item) => item.id !== workspace.id,
                );
                setSelectedWorkspaceId(nextWorkspace?.id ?? null);
                setSelectedProjectId(null);
                router.replace(
                  nextWorkspace === undefined
                    ? "/agent"
                    : workspacePageHref(nextWorkspace.slug, "agent"),
                );
                notifyWorkspaceDataChanged();
                router.refresh();
              }}
            />
          )}
        </>
      }
      Link={Link}
      workspaceData={workspaceData}
      canManageSettings={canManageSettings}
      allowLeave={currentMember !== undefined && canLeaveWorkspace(currentMember.role)}
      sidebarCompact={sidebarCompact}
      toggleSidebar={toggleSidebar}
      setWorkspaceCreateOpen={setWorkspaceCreateOpen}
      setWorkspaceLeaveOpen={setWorkspaceLeaveOpen}
      selectWorkspace={(item) =>
        changeWorkspace(item, router, setSelectedWorkspaceId, setSelectedProjectId)
      }
      getPageHref={(page) =>
        workspace === undefined
          ? `/${page}`
          : workspacePageHref(workspace.slug, page, {
              projectSlug: workspacePageSupportsProject(page)
                ? (selectedProject?.slug ?? null)
                : null,
            })
      }
      getViewHref={(view) =>
        workspace === undefined
          ? `/views?view=${encodeURIComponent(view.id)}`
          : workspaceViewHref(workspace.slug, view.slug)
      }
      navigate={(href) => router.push(href)}
      activePage={activePage}
      selectedViewId={selectedViewId}
      routeViewSlug={routeViewSlug}
      projectActive={pathname.startsWith("/projects/") || /^\/w\/[^/]+\/project\//.test(pathname)}
      settingsActive={settingsActive}
      settingsOpen={settingsOpen}
      setSettingsOpen={setSettingsOpen}
      telegramChatSettingsActive={telegramChatSettingsActive}
      notificationUnreadCount={notificationUnreadCount}
      logout={logout}
      breadcrumbs={breadcrumbs}
      connectionStatus={workspaceState.connectionStatus}
      setCreateOpen={setCreateOpen}
      setCreateViewOpen={setCreateViewOpen}
    >
      {children}
    </WorkspaceNavigation>
  );
}

export function WorkspaceShellSkeleton(): ReactNode {
  const { t } = useI18n();
  return (
    <WorkspaceLoading
      label={t("workspace.loading")}
      navigationLabel={t("nav.breadcrumbs")}
      items={workspaceNavigationPages}
    />
  );
}
export function WorkspaceRouteSkeleton(): ReactNode {
  const { t } = useI18n();
  return <LoadingPanel label={t("workspace.loading")} />;
}
function changeWorkspace(
  workspace: Readonly<{ id: string; slug: string }>,
  router: ReturnType<typeof useRouter>,
  setSelectedWorkspaceId: (workspaceId: string | null) => void,
  setSelectedProjectId: (projectId: string | null) => void,
): void {
  setSelectedWorkspaceId(workspace.id);
  setSelectedProjectId(null);
  router.push(workspacePageHref(workspace.slug, "agent"));
}
