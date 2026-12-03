import { Button } from "@radix-ui/themes";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { LayerDialog, LayerDialogClose } from "./LayerDialog.js";

const meta = {
  title: "Organisms/LayerDialog",
  component: LayerDialog,
  args: {
    className: "create-dialog",
    overlayClassName: "create-dialog-overlay",
    open: false,
    onOpenChange: fn(),
    title: "Create task",
    children: (
      <LayerDialogClose asChild>
        <Button>Close</Button>
      </LayerDialogClose>
    ),
  },
  render: function Interactive(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
        <LayerDialog {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
} satisfies Meta<typeof LayerDialog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
