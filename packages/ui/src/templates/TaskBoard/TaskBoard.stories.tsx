import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { TaskItem } from "../../organisms/TaskItem/TaskItem.js";
import { TaskBoard } from "./TaskBoard.js";

const item = { id: "app-12", title: "Review navigation" };
const meta = {
  title: "Templates/TaskBoard",
  component: TaskBoard<typeof item>,
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <TaskBoard
        {...args}
        onMoveTask={(task, id, tasks) => {
          args.onMoveTask(task, id, tasks);
          update({
            groups: args.groups.map((group) => ({
              ...group,
              tasks:
                group.id === id
                  ? [...group.tasks.filter((other) => other.id !== task.id), task]
                  : group.tasks.filter((other) => other.id !== task.id),
            })),
          });
        }}
      />
    );
  },
  args: {
    groups: [
      { id: "active", title: "In progress", tasks: [item] },
      { id: "done", title: "Done", tasks: [] },
    ],
    canDrag: true,
    movingTaskId: null,
    onMoveTask: fn(),
    renderCard: (task) => (
      <TaskItem
        layout="card"
        title={task.title}
        identifier="APP-12"
        status={null}
        previewLabel="Open task"
        onOpen={fn()}
      />
    ),
  },
} satisfies Meta<typeof TaskBoard<typeof item>>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Grouped: Story = {
  args: { rowGroups: [{ id: "design", title: "Design", tasks: [item] }] },
};
export const ReadOnly: Story = { args: { canDrag: false } };
