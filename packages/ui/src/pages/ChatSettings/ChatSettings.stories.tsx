import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { ChatSettings } from "./ChatSettings.js";

const meta = {
  title: "Pages/ChatSettings",
  component: ChatSettings,
  args: {
    backLink: (children) => <a href="#integrations">{children}</a>,
    chatName: "Design team",
    error: null,
    checked: true,
    saveState: "idle",
    updateHistoryAccess: fn(),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <ChatSettings
        {...args}
        updateHistoryAccess={(value) => {
          args.updateHistoryAccess(value);
          update({ checked: value });
        }}
      />
    );
  },
} satisfies Meta<typeof ChatSettings>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Saving: Story = { args: { saveState: "saving" } };
export const SaveError: Story = { args: { error: "Could not save chat settings." } };
