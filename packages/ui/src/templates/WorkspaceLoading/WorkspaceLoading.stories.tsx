import type { Meta, StoryObj } from "@storybook/react-vite";
import { WorkspaceLoading } from "./WorkspaceLoading.js";

const meta = {
  title: "Templates/WorkspaceLoading",
  component: WorkspaceLoading,
  args: {
    label: "Loading workspace…",
    navigationLabel: "Navigation",
    items: ["Projects", "Tasks", "Settings"],
  },
} satisfies Meta<typeof WorkspaceLoading>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
