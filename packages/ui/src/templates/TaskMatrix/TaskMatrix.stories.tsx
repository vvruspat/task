import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TaskMatrix } from "./TaskMatrix.js";

const item = { id: "app-12", title: "Review navigation" };
const meta = {
  title: "Templates/TaskMatrix",
  component: TaskMatrix,
  args: {
    matrix: {
      columns: [item],
      groups: [
        {
          key: "design",
          title: "Design",
          rows: [{ key: "review", title: "Review", cells: [[item]] }],
        },
      ],
    },
    primaryLabel: "Team",
    secondaryLabel: "Stage",
    emptyPrimary: "No team",
    emptySecondary: "No stage",
    emptyLabel: "No tasks",
    columnLabel: (column) => column.title,
    missingLabel: (cell) => cell.task,
    onOpenTask: fn(),
    renderCell: (task) => task.title,
  },
} satisfies Meta<typeof TaskMatrix>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { matrix: { columns: [], groups: [] } } };
export const MissingCell: Story = {
  args: {
    matrix: {
      columns: [item],
      groups: [
        { key: "team", title: "Design", rows: [{ key: "review", title: "Review", cells: [[]] }] },
      ],
    },
  },
};
