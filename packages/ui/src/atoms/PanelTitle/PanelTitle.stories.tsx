import type { Meta, StoryObj } from "@storybook/react-vite";
import { PanelTitle } from "./PanelTitle.js";

const meta = {
  title: "Atoms/PanelTitle",
  component: PanelTitle,
  args: { title: "Workspace settings" },
} satisfies Meta<typeof PanelTitle>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
