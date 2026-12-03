import type { Meta, StoryObj } from "@storybook/react-vite";
import { FormField, TextField } from "../../index.js";
import { CenteredForm } from "./CenteredForm.js";

const meta = {
  title: "Templates/CenteredForm",
  component: CenteredForm,
  args: {
    title: "Create workspace",
    description: "Choose a name for your team.",
    children: (
      <FormField label="Name" htmlFor="name">
        <TextField.Root id="name" />
      </FormField>
    ),
  },
} satisfies Meta<typeof CenteredForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
