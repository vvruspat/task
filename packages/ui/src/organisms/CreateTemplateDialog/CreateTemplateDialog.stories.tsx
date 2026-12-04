import { Button } from "@radix-ui/themes";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { member } from "../../../.storybook/fixtures.js";
import { CreateTemplateDialog } from "./CreateTemplateDialog.js";

const meta = {
  title: "Organisms/CreateTemplateDialog",
  component: CreateTemplateDialog,
  args: {
    busy: false,
    open: false,
    onOpenChange: fn(),
    members: [member],
    onCreate: fn(async () => {}),
  },
  render: function Interactive(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
        <CreateTemplateDialog {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
} satisfies Meta<typeof CreateTemplateDialog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
