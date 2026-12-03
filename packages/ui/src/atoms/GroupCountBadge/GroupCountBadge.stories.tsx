import type { Meta, StoryObj } from "@storybook/react-vite";
import { GroupCountBadge } from "./GroupCountBadge.js";

const meta = {
  title: "Atoms/GroupCountBadge",
  component: GroupCountBadge,
  args: { count: 4, statusColor: "#228855" },
} satisfies Meta<typeof GroupCountBadge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Neutral: Story = { args: { statusColor: undefined } };
