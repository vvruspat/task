import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NameEditor } from "./NameEditor.js";

const meta = {
  title: "Organisms/NameEditor",
  component: NameEditor,
  args: {
    name: "Studio",
    value: "Studio",
    saved: false,
    saving: false,
    error: null,
    onChange: fn(),
    submit: fn((event) => event.preventDefault()),
  },
} satisfies Meta<typeof NameEditor>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Changed: Story = { args: { value: "Design team" } };
export const Failed: Story = { args: { error: "Name already exists", value: "Design" } };
