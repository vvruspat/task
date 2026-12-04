import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { SettingSwitch } from "./SettingSwitch.js";

const meta = {
  title: "Molecules/SettingSwitch",
  component: SettingSwitch,
  args: { label: "Show subtasks", checked: true, onChange: fn() },
  render: function Interactive(args) {
    const [, updateArgs] = useArgs();
    return (
      <SettingSwitch
        {...args}
        onChange={(value) => {
          updateArgs({ checked: value });
          args.onChange(value);
        }}
      />
    );
  },
} satisfies Meta<typeof SettingSwitch>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Off: Story = { args: { checked: false } };
