"use client";
import { Avatar, Badge, Button, DropdownMenu, IconButton } from "@radix-ui/themes";
import type { SavedView, WorkspaceBootstrap, WorkspaceSummary } from "@task/api-client";
import {
  Bell,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  Columns3,
  FolderKanban,
  Grid3X3,
  Layers3,
  List,
  LogOut,
  type LucideIcon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Plus,
  Settings,
  SlidersHorizontal,
  UserRound,
  UsersRound,
  Workflow,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { MemberAvatar } from "../../atoms/MemberAvatar/MemberAvatar.js";
import { useI18n } from "../../i18n/i18n.js";
import type { MessageKey } from "../../i18n/messages.js";
import { WorkspaceFrame } from "../../templates/WorkspaceFrame/WorkspaceFrame.js";
export type WorkspacePage =
  | "agent"
  | "agent-history"
  | "kanban"
  | "notifications"
  | "projects"
  | "settings"
  | "settings/members"
  | "settings/profile"
  | "settings/integrations"
  | "templates"
  | "views";

export type WorkspaceRealtimeConnectionStatus =
  | "connecting"
  | "idle"
  | "live"
  | "offline"
  | "reconnecting";

type NavItem = {
  page: WorkspacePage;
  label: MessageKey;
  icon: LucideIcon;
};
const navigation: NavItem[] = [
  { page: "agent", label: "nav.agent", icon: Bot },
  { page: "projects", label: "nav.projects", icon: FolderKanban },
  { page: "views", label: "nav.savedViews", icon: Layers3 },
  { page: "templates", label: "nav.templates", icon: Workflow },
  { page: "notifications", label: "nav.notifications", icon: Bell },
  { page: "settings", label: "common.settings", icon: Settings },
];
const settingsNavigation: NavItem[] = [
  { page: "settings", label: "settings.general", icon: SlidersHorizontal },
  { page: "settings/members", label: "workspace.members", icon: UsersRound },
  { page: "settings/integrations", label: "integrations.title", icon: Plug },
];

export const workspaceNavigationPages = navigation.map((item) => item.page);
export function WorkspaceNavigation({
  children,
  overlays,
  Link,
  workspaceData,
  canManageSettings,
  allowLeave,
  sidebarCompact,
  toggleSidebar,
  setWorkspaceCreateOpen,
  setWorkspaceLeaveOpen,
  selectWorkspace,
  getPageHref,
  getViewHref,
  navigate,
  activePage,
  selectedViewId,
  routeViewSlug,
  projectActive,
  settingsActive,
  settingsOpen,
  setSettingsOpen,
  telegramChatSettingsActive,
  notificationUnreadCount,
  logout,
  breadcrumbs,
  connectionStatus,
  setCreateOpen,
  setCreateViewOpen,
}: Readonly<{
  children: ReactNode;
  overlays: ReactNode;
  Link: ComponentType<{ href: string; className?: string; title?: string; children: ReactNode }>;
  workspaceData: WorkspaceBootstrap | null;
  canManageSettings: boolean;
  allowLeave: boolean;
  sidebarCompact: boolean;
  toggleSidebar: () => void;
  setWorkspaceCreateOpen: (value: boolean) => void;
  setWorkspaceLeaveOpen: (value: boolean) => void;
  selectWorkspace: (workspace: WorkspaceSummary) => void;
  getPageHref: (page: WorkspacePage) => string;
  getViewHref: (view: SavedView) => string;
  navigate: (value: string) => void;
  activePage: WorkspacePage | null;
  selectedViewId: string | null | undefined;
  routeViewSlug: string | undefined;
  projectActive: boolean;
  settingsActive: boolean;
  settingsOpen: boolean;
  setSettingsOpen: (value: boolean) => void;
  telegramChatSettingsActive: boolean;
  notificationUnreadCount: number;
  logout: () => void;
  breadcrumbs: readonly { href?: string; label: string }[];
  connectionStatus: WorkspaceRealtimeConnectionStatus;
  setCreateOpen: (value: boolean) => void;
  setCreateViewOpen: (value: boolean) => void;
}>): ReactNode {
  const { t } = useI18n();
  const workspace = workspaceData?.workspace;
  const currentMember = workspaceData?.currentMember;
  return (
    <WorkspaceFrame
      compact={sidebarCompact}
      sidebar={
        <>
          <div className="brand">
            {workspace === undefined ? (
              <Link className="brand-home" href="/agent" title={t("common.appName")}>
                <span className="brand-mark">{t("common.appName").slice(0, 2).toUpperCase()}</span>
                <span className="brand-copy">
                  <strong>{t("common.appName")}</strong>
                  <small>{t("common.workspace")}</small>
                </span>
              </Link>
            ) : (
              <DropdownMenu.Root>
                <DropdownMenu.Trigger>
                  <button
                    className="brand-home"
                    type="button"
                    aria-label={t("nav.workspaceMenu")}
                    title={workspace.name}
                  >
                    <span className="brand-mark">{workspace.name.slice(0, 2).toUpperCase()}</span>
                    <span className="brand-copy">
                      <strong>{workspace.name}</strong>
                      <small>{t("common.workspace")}</small>
                    </span>
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Content align="start">
                  <DropdownMenu.Sub>
                    <DropdownMenu.SubTrigger>{t("nav.changeWorkspace")}</DropdownMenu.SubTrigger>
                    <DropdownMenu.SubContent>
                      {workspaceData?.availableWorkspaces.map((item) => (
                        <DropdownMenu.Item key={item.id} onSelect={() => selectWorkspace(item)}>
                          {item.name}
                          {item.id === workspace.id && <Check size={14} />}
                        </DropdownMenu.Item>
                      ))}
                      <DropdownMenu.Separator />
                      <DropdownMenu.Item onSelect={() => setWorkspaceCreateOpen(true)}>
                        <Plus size={14} /> {t("workspace.createNew")}
                      </DropdownMenu.Item>
                    </DropdownMenu.SubContent>
                  </DropdownMenu.Sub>
                  {canManageSettings && (
                    <>
                      <DropdownMenu.Separator />
                      <DropdownMenu.Item onSelect={() => navigate(getPageHref("settings"))}>
                        {t("common.settings")}
                      </DropdownMenu.Item>
                    </>
                  )}
                  {allowLeave && (
                    <>
                      <DropdownMenu.Separator />
                      <DropdownMenu.Item color="red" onSelect={() => setWorkspaceLeaveOpen(true)}>
                        <LogOut size={14} /> {t("workspace.leave")}
                      </DropdownMenu.Item>
                    </>
                  )}
                </DropdownMenu.Content>
              </DropdownMenu.Root>
            )}
          </div>
          <nav>
            {navigation.map(({ page, label: labelKey, icon: Icon }) => {
              if (page === "settings" && !canManageSettings) return null;
              const label = t(labelKey);
              const href = getPageHref(page);
              if (page === "views")
                return (
                  <div className="nav-section" key={page}>
                    <div
                      className={
                        activePage === page || routeViewSlug !== undefined
                          ? "nav-item nav-parent active"
                          : "nav-item nav-parent"
                      }
                    >
                      <Link href={href} title={sidebarCompact ? label : undefined}>
                        <Icon size={16} />
                        <span>{label}</span>
                      </Link>
                      <IconButton
                        size="1"
                        variant="ghost"
                        color="gray"
                        aria-label={t("views.create")}
                        onClick={() => {
                          setCreateViewOpen(true);
                          navigate(href);
                        }}
                      >
                        <Plus size={13} />
                      </IconButton>
                    </div>
                    {workspaceData?.views.map((view) => (
                      <Link
                        key={view.id}
                        href={getViewHref(view)}
                        className={
                          (activePage === "views" && selectedViewId === view.id) ||
                          routeViewSlug === view.slug
                            ? "nav-subitem active"
                            : "nav-subitem"
                        }
                      >
                        {view.layout === "board" ? (
                          <Columns3 size={13} />
                        ) : view.layout === "matrix" ? (
                          <Grid3X3 size={13} />
                        ) : (
                          <List size={13} />
                        )}
                        <span>{view.name}</span>
                      </Link>
                    ))}
                  </div>
                );
              if (page === "settings")
                return (
                  <div className="nav-section" key={page}>
                    <div
                      className={
                        settingsActive ? "nav-item nav-parent active" : "nav-item nav-parent"
                      }
                    >
                      <Link href={href} title={sidebarCompact ? label : undefined}>
                        <Icon size={16} />
                        <span>{label}</span>
                      </Link>
                      <IconButton
                        size="1"
                        variant="ghost"
                        color="gray"
                        aria-expanded={settingsOpen}
                        aria-label={
                          settingsOpen
                            ? t("settings.collapseSections")
                            : t("settings.expandSections")
                        }
                        onClick={() => setSettingsOpen(!settingsOpen)}
                      >
                        {settingsOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                      </IconButton>
                    </div>
                    {settingsOpen &&
                      settingsNavigation.map(
                        ({ page: settingsPage, label: settingsLabelKey, icon: SettingsIcon }) => {
                          const settingsLabel = t(settingsLabelKey);
                          const settingsHref = getPageHref(settingsPage);
                          return (
                            <Link
                              key={settingsPage}
                              href={settingsHref}
                              title={sidebarCompact ? settingsLabel : undefined}
                              className={
                                activePage === settingsPage ||
                                (settingsPage === "settings/integrations" &&
                                  telegramChatSettingsActive)
                                  ? "nav-subitem active"
                                  : "nav-subitem"
                              }
                            >
                              <SettingsIcon size={13} />
                              <span>{settingsLabel}</span>
                            </Link>
                          );
                        },
                      )}
                  </div>
                );
              return (
                <Link
                  key={href}
                  href={href}
                  title={sidebarCompact ? label : undefined}
                  className={
                    activePage === page || (page === "projects" && projectActive)
                      ? "nav-item active"
                      : "nav-item"
                  }
                >
                  <Icon size={16} />
                  <span>{label}</span>
                  {page === "notifications" && notificationUnreadCount > 0 && (
                    <Badge color="red" size="1">
                      {notificationUnreadCount > 99 ? "99+" : notificationUnreadCount}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger>
              <Button
                className="profile"
                type="button"
                size="2"
                variant="ghost"
                color="gray"
                title={sidebarCompact ? (currentMember?.displayName ?? t("nav.user")) : undefined}
              >
                {currentMember ? (
                  <MemberAvatar member={currentMember} size="2" />
                ) : (
                  <Avatar radius="full" size="2" fallback="?" />
                )}
                <span className="profile-copy">
                  <strong>{currentMember?.displayName ?? t("nav.user")}</strong>
                  <small>
                    {currentMember === undefined
                      ? t("nav.disconnected")
                      : t(`workspace.role.${currentMember.role}`)}
                  </small>
                </span>
                <MoreHorizontal size={14} />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="end">
              <DropdownMenu.Item onSelect={() => navigate(getPageHref("settings/profile"))}>
                <UserRound size={14} /> {t("nav.profile")}
              </DropdownMenu.Item>
              <DropdownMenu.Item color="red" onSelect={() => void logout()}>
                <LogOut size={14} /> {t("nav.logout")}
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        </>
      }
      header={
        <>
          <nav aria-label={t("nav.breadcrumbs")} className="topbar-breadcrumbs">
            {" "}
            <IconButton
              className="sidebar-collapse-button"
              size="1"
              variant="soft"
              color="gray"
              aria-label={sidebarCompact ? t("nav.expandSidebar") : t("nav.collapseSidebar")}
              title={sidebarCompact ? t("nav.expandSidebar") : t("nav.collapseSidebar")}
              onClick={toggleSidebar}
            >
              {sidebarCompact ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
            </IconButton>
            {breadcrumbs.map((breadcrumb, index) => (
              <span key={`${breadcrumb.href ?? "current"}:${breadcrumb.label}`}>
                {index > 0 && <ChevronRight aria-hidden="true" size={14} />}
                {breadcrumb.href === undefined ? (
                  <strong aria-current="page">{breadcrumb.label}</strong>
                ) : (
                  <Link href={breadcrumb.href}>{breadcrumb.label}</Link>
                )}
              </span>
            ))}
          </nav>
          <div>
            <WorkspaceRealtimeStatusBadge status={connectionStatus} />
            {workspace && workspace.members.length > 0 && (
              <ul className="workspace-member-stack" aria-label={t("workspace.members")}>
                {workspace.members.slice(0, 3).map((member) => (
                  <li key={member.userId}>
                    <MemberAvatar member={member} />
                  </li>
                ))}
              </ul>
            )}
            <Button size="1" onClick={() => setCreateOpen(true)}>
              <Plus size={14} /> {t("common.create")}
            </Button>
          </div>
        </>
      }
      overlays={overlays}
    >
      {children}
    </WorkspaceFrame>
  );
}
function WorkspaceRealtimeStatusBadge({
  status,
}: Readonly<{ status: WorkspaceRealtimeConnectionStatus }>): ReactNode {
  const { t } = useI18n();
  if (status === "idle" || status === "live") return null;
  if (status === "offline") {
    return (
      <Badge aria-live="polite" color="red" role="status" variant="soft">
        {t("workspace.realtimeOffline")}
      </Badge>
    );
  }
  return (
    <Badge
      aria-live="polite"
      color={status === "connecting" ? "gray" : "amber"}
      role="status"
      variant="soft"
    >
      {t(
        status === "connecting" ? "workspace.realtimeConnecting" : "workspace.realtimeReconnecting",
      )}
    </Badge>
  );
}
