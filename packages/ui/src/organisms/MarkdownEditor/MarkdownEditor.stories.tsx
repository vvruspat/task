import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { MarkdownEditor } from "./MarkdownEditor.js";

const meta = {
  title: "Organisms/MarkdownEditor",
  component: MarkdownEditor,
  args: { ariaLabel: "Description", value: "Write a **description**", onChange: fn() },
  render: function Interactive(args) {
    const [, updateArgs] = useArgs();
    return (
      <MarkdownEditor
        {...args}
        onChange={(value) => {
          updateArgs({ value: value });
          args.onChange(value);
        }}
      />
    );
  },
} satisfies Meta<typeof MarkdownEditor>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
