import type { Meta, StoryObj } from "@storybook/react-vite";
import { MessagePanel } from "../../index.js";
import { WorkspaceFrame } from "./WorkspaceFrame.js";

const meta = {
  title: "Templates/WorkspaceFrame",
  component: WorkspaceFrame,
  args: {
    sidebar: <nav>Projects</nav>,
    header: <strong>Studio</strong>,
    children: <MessagePanel text="Choose a project" />,
  },
} satisfies Meta<typeof WorkspaceFrame>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Compact: Story = { args: { compact: true } };
