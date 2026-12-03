import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { bootstrap, view } from "../../../.storybook/fixtures.js";
import { WorkspaceNavigation } from "./WorkspaceNavigation.js";

const meta = {
  title: "Templates/WorkspaceNavigation",
  component: WorkspaceNavigation,
  args: {
    children: <h1>Review queue</h1>,
    overlays: null,
    Link: (props) => <a {...props} />,
    workspaceData: bootstrap,
    canManageSettings: true,
    allowLeave: true,
    sidebarCompact: false,
    getPageHref: (page) => "#" + page,
    getViewHref: (item) => "#" + item.slug,
    activePage: "views",
    selectedViewId: view.id,
    routeViewSlug: view.slug,
    projectActive: false,
    settingsActive: false,
    settingsOpen: false,
    telegramChatSettingsActive: false,
    notificationUnreadCount: 5,
    breadcrumbs: [{ href: "#", label: "Studio" }, { label: "Review queue" }],
    connectionStatus: "live",
    toggleSidebar: fn(),
    setWorkspaceCreateOpen: fn(),
    setWorkspaceLeaveOpen: fn(),
    selectWorkspace: fn(),
    navigate: fn(),
    setSettingsOpen: fn(),
    logout: fn(),
    setCreateOpen: fn(),
    setCreateViewOpen: fn(),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <WorkspaceNavigation
        {...args}
        setSettingsOpen={(value) => {
          args.setSettingsOpen(value);
          update({ settingsOpen: value });
        }}
      />
    );
  },
} satisfies Meta<typeof WorkspaceNavigation>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Compact: Story = { args: { sidebarCompact: true } };
export const Offline: Story = { args: { connectionStatus: "offline" } };
export const Guest: Story = { args: { canManageSettings: false } };
