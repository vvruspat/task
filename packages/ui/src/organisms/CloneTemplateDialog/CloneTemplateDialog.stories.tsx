import { Button } from "@radix-ui/themes";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { template } from "../../../.storybook/fixtures.js";
import { CloneTemplateDialog } from "./CloneTemplateDialog.js";

const meta = {
  title: "Organisms/CloneTemplateDialog",
  component: CloneTemplateDialog,
  args: {
    busy: false,
    open: false,
    onOpenChange: fn(),
    detail: template,
    onClone: fn(async () => {}),
  },
  render: function Interactive(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
        <CloneTemplateDialog {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
} satisfies Meta<typeof CloneTemplateDialog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
