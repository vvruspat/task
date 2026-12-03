import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CommentCount, TaskStatusIndicator } from "../../index.js";
import { TaskItem } from "./TaskItem.js";

const meta = {
  title: "Organisms/TaskItem",
  component: TaskItem,
  args: {
    layout: "card",
    title: "Review navigation",
    previewLabel: "Open task",
    onOpen: fn(),
    identifier: "APP-12",
    status: <TaskStatusIndicator />,
    comments: <CommentCount count={2} label="2 comments" />,
  },
} satisfies Meta<typeof TaskItem>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Row: Story = { args: { layout: "row" } };
export const Moving: Story = { args: { moving: true } };
