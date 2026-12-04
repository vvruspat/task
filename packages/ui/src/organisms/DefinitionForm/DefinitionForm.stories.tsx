import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { member, template } from "../../../.storybook/fixtures.js";
import { DefinitionForm } from "./DefinitionForm.js";

const meta = {
  title: "Organisms/DefinitionForm",
  component: DefinitionForm,
  args: { busy: false, detail: template, members: [member], onSave: fn(async () => {}) },
} satisfies Meta<typeof DefinitionForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Busy: Story = { args: { busy: true } };
