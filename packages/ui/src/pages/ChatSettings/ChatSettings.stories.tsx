import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { ChatSettings } from "./ChatSettings.js";

const meta = {
  title: "Pages/ChatSettings",
  component: ChatSettings,
  args: {
    backLink: (children) => <a href="#integrations">{children}</a>,
    chatName: "Design team",
    error: null,
    checked: true,
    saveState: "idle",
    updateHistoryAccess: fn(),
    projects: [
      { id: "north", title: "North" },
      { id: "beacon", title: "Beacon" },
    ],
    monitorConfigured: true,
    monitorProjectIds: ["north"],
    updateMonitorProjects: fn(),
    stopMonitoring: fn(),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <ChatSettings
        {...args}
        stopMonitoring={() => {
          args.stopMonitoring();
          update({ monitorProjectIds: [] });
        }}
        updateMonitorProjects={(ids) => {
          args.updateMonitorProjects(ids);
          update({ monitorProjectIds: ids });
        }}
        updateHistoryAccess={(value) => {
          args.updateHistoryAccess(value);
          update({ checked: value, ...(!value ? { monitorProjectIds: [] } : {}) });
        }}
      />
    );
  },
} satisfies Meta<typeof ChatSettings>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const NoProjects: Story = { args: { projects: [], monitorProjectIds: [] } };
export const NotConfigured: Story = { args: { monitorConfigured: false, monitorProjectIds: [] } };
export const NoHistory: Story = { args: { checked: false, monitorProjectIds: [] } };
export const Saving: Story = { args: { saveState: "saving" } };
export const SaveError: Story = { args: { error: "Could not save chat settings." } };
