import type { Meta, StoryObj } from "@storybook/react-vite";
import { TaskStatusIndicator } from "./TaskStatusIndicator.js";

const meta = {
  title: "Atoms/TaskStatusIndicator",
  component: TaskStatusIndicator,
  args: { color: "#3268cd", size: "sm" },
} satisfies Meta<typeof TaskStatusIndicator>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Small: Story = { args: { size: "xs" } };
export const Large: Story = { args: { size: "md" } };
export const Completed: Story = { args: { color: "#38a659", done: true } };
