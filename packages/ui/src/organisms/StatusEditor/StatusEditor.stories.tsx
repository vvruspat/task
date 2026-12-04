import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { status } from "../../../.storybook/fixtures.js";
import { StatusEditor } from "./StatusEditor.js";

const meta = {
  title: "Organisms/StatusEditor",
  component: StatusEditor,
  args: {
    orderedStatuses: [status, { ...status, id: "review", name: "In review", color: "#cc7733" }],
    newName: "",
    newColor: "#2266bb",
    busy: false,
    error: null,
    persistOrder: fn(),
    setNewName: fn(),
    setNewColor: fn(),
    createStatus: fn(),
    onMutate: fn(async () => {}),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <StatusEditor
        {...args}
        persistOrder={(value) => {
          args.persistOrder(value);
          update({ orderedStatuses: value });
        }}
        setNewName={(value) => {
          args.setNewName(value);
          update({ newName: value });
        }}
        setNewColor={(value) => {
          args.setNewColor(value);
          update({ newColor: value });
        }}
      />
    );
  },
} satisfies Meta<typeof StatusEditor>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Pending: Story = { args: { busy: true, newName: "Approved" } };
export const SaveError: Story = { args: { error: "Could not save the order." } };
