import type { Meta, StoryObj } from "@storybook/react-vite";
import { FormField } from "./FormField.js";

const meta = {
  title: "Molecules/FormField",
  component: FormField,
  args: {
    label: "Project name",
    htmlFor: "project-name",
    children: <input id="project-name" defaultValue="Studio" />,
  },
} satisfies Meta<typeof FormField>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
