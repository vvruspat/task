import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { member } from "../../../.storybook/fixtures.js";
import { MemberTable } from "./MemberTable.js";

const meta = {
  title: "Organisms/MemberTable",
  component: MemberTable,
  args: {
    members: [member],
    canManage: (): boolean => true,
    updateRole: fn(),
    removeMember: fn(),
    busyMemberId: null,
    error: null,
  },
} satisfies Meta<typeof MemberTable>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const ReadOnly: Story = { args: { canManage: () => false } };
export const Updating: Story = { args: { busyMemberId: member.id } };
