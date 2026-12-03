import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { chatPreview } from "../../../.storybook/fixtures.js";
import { TelegramConnectionScreen } from "./TelegramConnectionScreen.js";

const meta = {
  title: "Pages/TelegramConnectionScreen",
  component: TelegramConnectionScreen,
  args: {
    preview: chatPreview,
    result: null,
    selectedWorkspaceId: "studio",
    setSelectedWorkspaceId: fn(),
    canSubmit: true,
    submitting: false,
    complete: fn(),
    onClose: fn(),
    error: null,
  },
} satisfies Meta<typeof TelegramConnectionScreen>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Connected: Story = {
  args: {
    result: {
      status: "chat_connected",
      chatTitle: "Design team",
      workspace: { id: "studio", name: "Studio", slug: "studio" },
    },
  },
};
export const Loading: Story = { args: { preview: null, canSubmit: false } };
