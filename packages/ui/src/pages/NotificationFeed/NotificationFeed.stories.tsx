import type { Meta, StoryObj } from "@storybook/react-vite";
import { NotificationSummary } from "../../index.js";
import { NotificationFeed } from "./NotificationFeed.js";

const meta = {
  title: "Pages/NotificationFeed",
  component: NotificationFeed,
  args: {
    title: "Notifications",
    subtitle: "Updates from your workspace",
    loading: "Loading…",
    emptyTitle: "All caught up",
    emptyText: "Activity will appear here.",
    count: 1,
    error: null,
    children: (
      <NotificationSummary
        actor="Alex"
        message="assigned an issue"
        subject="APP-12"
        time="12:30"
        icon="A"
      />
    ),
  },
} satisfies Meta<typeof NotificationFeed>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { count: 0, children: null } };
export const Loading: Story = { args: { count: null, children: null } };
export const Failed: Story = {
  args: { count: null, error: "Unable to load updates", children: null },
};
