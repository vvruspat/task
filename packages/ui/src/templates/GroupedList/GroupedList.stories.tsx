import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TaskItem } from "../../organisms/TaskItem/TaskItem.js";
import { GroupedList } from "./GroupedList.js";

const item = { id: "app-12", title: "Review navigation" };
const meta = {
  title: "Templates/GroupedList",
  component: GroupedList,
  args: {
    groups: [{ id: "active", title: "Active", tasks: [item] }],
    getSubgroups: (group) => [group],
    showSubgroups: false,
    renderItem: (task) => (
      <TaskItem
        layout="row"
        title={task.id}
        identifier="APP-12"
        status="Active"
        previewLabel="Open task"
        onOpen={fn()}
      />
    ),
  },
} satisfies Meta<typeof GroupedList>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Subgroups: Story = { args: { showSubgroups: true } };
