import type { Meta, StoryObj } from "@storybook/react-vite";
import { UserRound } from "lucide-react";
import { PropertyRow } from "./PropertyRow.js";

const meta = {
  title: "Molecules/PropertyRow",
  component: PropertyRow,
  args: { label: "Assignee", icon: <UserRound size={16} />, children: "Alex" },
} satisfies Meta<typeof PropertyRow>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
