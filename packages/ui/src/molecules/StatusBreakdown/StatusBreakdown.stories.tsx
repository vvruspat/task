import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusBreakdown } from "./StatusBreakdown.js";

const meta = {
  title: "Molecules/StatusBreakdown",
  component: StatusBreakdown,
  args: {
    slices: [
      { id: "todo", label: "To do", color: "#63718a", count: 2 },
      { id: "done", label: "Done", color: "#38874b", count: 3 },
    ],
    label: "5 subtasks, 2 to do and 3 done",
  },
} satisfies Meta<typeof StatusBreakdown>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Legend: Story = { args: { mode: "legend" } };
export const Chart: Story = { args: { mode: "chart" } };
export const Empty: Story = { args: { slices: [] } };
