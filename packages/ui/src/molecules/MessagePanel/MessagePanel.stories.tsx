import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MessagePanel } from "./MessagePanel.js";

const meta = {
  title: "Molecules/MessagePanel",
  component: MessagePanel,
  args: { text: "Select a project to view its issues." },
} satisfies Meta<typeof MessagePanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Retry: Story = {
  args: {
    title: "Workspace unavailable",
    text: "The connection was interrupted.",
    action: { label: "Retry", onClick: fn() },
  },
};
