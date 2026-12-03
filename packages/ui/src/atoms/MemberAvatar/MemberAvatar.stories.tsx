import type { Meta, StoryObj } from "@storybook/react-vite";
import { member } from "../../../.storybook/fixtures.js";
import { MemberAvatar } from "./MemberAvatar.js";

const meta = {
  component: MemberAvatar,
  title: "Atoms/MemberAvatar",
  args: { member },
} satisfies Meta<typeof MemberAvatar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Initials: Story = {};
export const Profile: Story = { args: { size: "2" } };
