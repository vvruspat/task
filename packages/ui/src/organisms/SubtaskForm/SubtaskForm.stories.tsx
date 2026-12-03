import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SubtaskForm } from "./SubtaskForm.js";

const meta = {
  title: "Organisms/SubtaskForm",
  component: SubtaskForm,
  args: {
    open: true,
    onOpenChange: fn(),
    portalContainer: null,
    saving: false,
    title: "Check keyboard navigation",
    setTitle: fn(),
    component: "Web",
    setComponent: fn(),
    error: null,
    submit: fn((event) => event.preventDefault()),
  },
} satisfies Meta<typeof SubtaskForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { title: "", component: "" } };
export const Saving: Story = { args: { saving: true } };
