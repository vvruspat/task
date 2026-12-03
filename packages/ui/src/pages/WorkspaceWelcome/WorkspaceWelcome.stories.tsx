import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { WorkspaceWelcome } from "./WorkspaceWelcome.js";

const meta = {
  title: "Pages/WorkspaceWelcome",
  component: WorkspaceWelcome,
  args: { submit: fn((event) => event.preventDefault()), error: null, submitting: false },
} satisfies Meta<typeof WorkspaceWelcome>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Submitting: Story = { args: { submitting: true } };
