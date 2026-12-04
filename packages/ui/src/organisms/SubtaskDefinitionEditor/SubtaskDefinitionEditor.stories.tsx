import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { member } from "../../../.storybook/fixtures.js";
import { SubtaskDefinitionEditor } from "./SubtaskDefinitionEditor.js";

const meta = {
  title: "Organisms/SubtaskDefinitionEditor",
  component: SubtaskDefinitionEditor,
  args: {
    members: [member],
    subtasks: [{ title: "Review draft", labels: ["design"] }],
    onChange: fn(),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return <SubtaskDefinitionEditor {...args} onChange={(subtasks) => update({ subtasks })} />;
  },
} satisfies Meta<typeof SubtaskDefinitionEditor>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
