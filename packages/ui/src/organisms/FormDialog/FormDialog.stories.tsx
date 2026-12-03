import { Button, TextField } from "@radix-ui/themes";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { FormDialog } from "./FormDialog.js";

const meta = {
  title: "Organisms/FormDialog",
  component: FormDialog,
  args: {
    open: false,
    onOpenChange: fn(),
    title: "Create view",
    description: "Choose a name",
    children: <TextField.Root aria-label="View name" />,
  },
  render: function Interactive(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
        <FormDialog {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
} satisfies Meta<typeof FormDialog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
