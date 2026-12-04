import type { Meta, StoryObj } from "@storybook/react-vite";
import { KanbanColumn } from "./KanbanColumn.js";

const meta = {
  title: "Organisms/KanbanColumn",
  component: KanbanColumn,
  args: {
    title: "In progress",
    color: "#628acc",
    emptyDescription: "No description",
    tasks: [
      { id: "one", title: "Review navigation", description: "Check keyboard shortcuts" },
      { id: "two", title: "Publish guide" },
    ],
  },
} satisfies Meta<typeof KanbanColumn>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { tasks: [] } };
