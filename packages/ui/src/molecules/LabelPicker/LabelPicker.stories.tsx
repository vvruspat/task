import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { LabelPicker } from "./LabelPicker.js";

const meta = {
  title: "Molecules/LabelPicker",
  component: LabelPicker,
  args: { selected: ["design"], options: ["design", "review", "backend"], onChange: fn() },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <LabelPicker
        {...args}
        onChange={(value) => {
          args.onChange(value);
          update({ selected: value });
        }}
      />
    );
  },
} satisfies Meta<typeof LabelPicker>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Compact: Story = { args: { compact: true } };
export const Disabled: Story = { args: { disabled: true } };
