import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { SearchPicker } from "./SearchPicker.js";

const meta = {
  title: "Molecules/SearchPicker",
  component: SearchPicker,
  args: {
    choices: [
      { value: "todo", label: "To do" },
      { value: "done", label: "Done" },
    ],
    selected: "todo",
    trigger: "Change status",
    title: "To do",
    label: "Change status",
    searchLabel: "Search statuses",
    placeholder: "Search…",
    onChange: fn(),
  },
  render: function Interactive(args) {
    const [, updateArgs] = useArgs();
    return (
      <SearchPicker
        {...args}
        onChange={(value) => {
          updateArgs({ selected: value });
          args.onChange(value);
        }}
      />
    );
  },
} satisfies Meta<typeof SearchPicker>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
