import type { Meta, StoryObj } from "@storybook/react-vite";
import { CommentCount } from "./CommentCount.js";

const meta = {
  title: "Atoms/CommentCount",
  component: CommentCount,
  args: { count: 3, label: "3 comments" },
} satisfies Meta<typeof CommentCount>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Zero: Story = { args: { count: 0, label: "No comments" } };
