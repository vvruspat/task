import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { invitation } from "../../../.storybook/fixtures.js";
import { InvitationScreen } from "./InvitationScreen.js";

const meta = {
  title: "Pages/InvitationScreen",
  component: InvitationScreen,
  args: {
    preview: { ...invitation, workspaceName: "Studio" },
    submitting: false,
    accept: fn(),
    error: null,
  },
} satisfies Meta<typeof InvitationScreen>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Loading: Story = { args: { preview: null } };
export const Expired: Story = {
  args: { preview: { ...invitation, workspaceName: "Studio", status: "expired" } },
};
