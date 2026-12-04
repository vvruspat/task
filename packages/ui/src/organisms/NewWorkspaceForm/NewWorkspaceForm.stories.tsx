import { Button } from "@radix-ui/themes";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { NewWorkspaceForm } from "./NewWorkspaceForm.js";

const meta = {
  title: "Organisms/NewWorkspaceForm",
  component: NewWorkspaceForm,
  args: {
    open: false,
    onOpenChange: fn(),
    name: "Studio",
    setName: fn(),
    error: null,
    submitting: false,
    submit: fn((event) => event.preventDefault()),
  },
  render: function Interactive(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
        <NewWorkspaceForm {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
} satisfies Meta<typeof NewWorkspaceForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
