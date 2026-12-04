import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FolderAssignment } from "./FolderAssignment.js";

const meta = {
  title: "Organisms/FolderAssignment",
  component: FolderAssignment,
  args: {
    label: "No linked folder",
    actionLabel: "Choose folder",
    disabled: false,
    error: null,
    onSelect: fn(),
  },
} satisfies Meta<typeof FolderAssignment>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Linked: Story = {
  args: {
    label: undefined,
    link: { href: "https://example.com/design", label: "Design" },
    actionLabel: "Change folder",
  },
};
export const PathInput: Story = {
  args: { compact: true, children: <input aria-label="Folder path" defaultValue="disk:/Studio" /> },
};
export const Failed: Story = { args: { error: "Could not save this folder" } };
