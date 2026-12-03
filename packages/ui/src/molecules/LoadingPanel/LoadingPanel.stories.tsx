import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoadingPanel } from "./LoadingPanel.js";

const meta = {
  title: "Molecules/LoadingPanel",
  component: LoadingPanel,
  args: { label: "Loading workspace…" },
} satisfies Meta<typeof LoadingPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
