import type { Meta, StoryObj } from "@storybook/react-vite";
import { Layers3 } from "lucide-react";
import { fn } from "storybook/test";
import { EmptyState } from "./EmptyState.js";

const meta = {
  title: "Organisms/EmptyState",
  component: EmptyState,
  args: {
    icon: <Layers3 />,
    title: "No saved views",
    description: "Create a view for your team.",
    actionLabel: "Create view",
    onAction: fn(),
  },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
