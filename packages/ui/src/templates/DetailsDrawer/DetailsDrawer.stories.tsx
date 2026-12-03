import { Button } from "@radix-ui/themes";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { DetailsDrawer } from "./DetailsDrawer.js";

const meta = {
  title: "Templates/DetailsDrawer",
  component: DetailsDrawer,
  args: {
    open: false,
    onClose: fn(),
    title: "APP-12",
    description: "Task preview",
    closeLabel: "Close task",
    children: () => <p>Review navigation</p>,
  },
  render: function Interactive(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
        <DetailsDrawer {...args} open={open} onClose={() => setOpen(false)} />
      </>
    );
  },
} satisfies Meta<typeof DetailsDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
