import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { bootstrap, task } from "../../../.storybook/fixtures.js";
import { TaskDetailsScreen } from "./TaskDetailsScreen.js";

const meta = {
  title: "Pages/TaskDetailsScreen",
  component: TaskDetailsScreen,
  args: {
    data: bootstrap,
    currentTask: task,
    identifier: "APP-12",
    portalContainer: null,

    saving: false,
    deleting: false,
    deleteOpen: false,
    mutationError: null,

    addSubtask: null,
    folders: null,
    children: null,
    Link: (props) => <a {...props} />,
    getIssueHref: (_key, item) => "#" + item.id,
    issueIdentifier: (key, number) => key + "-" + number,

    setDeleteOpen: fn(),

    deleteTask: fn(),
    mutate: fn(async () => {}),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <TaskDetailsScreen
        {...args}
        setDeleteOpen={(value) => {
          args.setDeleteOpen(value);
          update({ deleteOpen: value });
        }}
      />
    );
  },
} satisfies Meta<typeof TaskDetailsScreen>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const DeleteConfirmation: Story = { args: { deleteOpen: true } };
export const SaveFailure: Story = { args: { mutationError: "Could not update this issue." } };
