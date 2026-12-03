import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { template } from "../../../.storybook/fixtures.js";
import { MetadataForm } from "./MetadataForm.js";

const meta = {
  title: "Organisms/MetadataForm",
  component: MetadataForm,
  args: { busy: false, detail: template, onSave: fn(async () => {}) },
} satisfies Meta<typeof MetadataForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Busy: Story = { args: { busy: true } };
