import type { Meta, StoryObj } from "@storybook/react-vite";
import { NotificationSummary } from "./NotificationSummary.js";

const meta = {
  title: "Molecules/NotificationSummary",
  component: NotificationSummary,
  args: {
    actor: "Alex",
    message: "assigned an issue to you",
    subject: "APP-12 · Review navigation",
    time: "12:30",
    icon: "A",
  },
} satisfies Meta<typeof NotificationSummary>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
