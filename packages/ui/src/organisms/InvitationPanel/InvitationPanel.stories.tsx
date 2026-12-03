import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { invitation } from "../../../.storybook/fixtures.js";
import { InvitationPanel } from "./InvitationPanel.js";

const meta = {
  title: "Organisms/InvitationPanel",
  component: InvitationPanel,
  args: {
    email: "designer@example.com",
    setEmail: fn(),
    role: "member",
    setRole: fn(),
    invitations: [invitation],
    loading: false,
    submitting: false,
    revokingId: null,
    revoke: fn(),
    submit: fn((event) => event.preventDefault()),
    error: null,
  },
} satisfies Meta<typeof InvitationPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { invitations: [] } };
export const Loading: Story = { args: { loading: true } };
export const Revoking: Story = { args: { revokingId: invitation.id } };
