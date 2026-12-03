import { Button } from "@radix-ui/themes";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ConfirmationDialog } from "./ConfirmationDialog.js";

const meta = {
  title: "Organisms/ConfirmationDialog",
  component: ConfirmationDialog,
  args: {
    trigger: <Button>Archive template</Button>,
    title: "Archive template?",
    description: "Existing tasks will keep their template.",
    cancelLabel: "Cancel",
    actionLabel: "Archive",
    onConfirm: fn(),
    closeOnConfirm: true,
  },
} satisfies Meta<typeof ConfirmationDialog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const SaveError: Story = { args: { error: "Archive failed" } };
