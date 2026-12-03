import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { SettingSelect } from "./SettingSelect.js";

const meta = {
  title: "Molecules/SettingSelect",
  component: SettingSelect,
  args: {
    label: "Group by",
    description: "First grouping level",
    value: "status",
    options: [
      { value: "status", label: "Status" },
      { value: "project", label: "Project" },
    ],
    onChange: fn(),
  },
  render: function Interactive(args) {
    const [, updateArgs] = useArgs();
    return (
      <SettingSelect
        {...args}
        onChange={(value) => {
          updateArgs({ value: value });
          args.onChange(value);
        }}
      />
    );
  },
} satisfies Meta<typeof SettingSelect>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
