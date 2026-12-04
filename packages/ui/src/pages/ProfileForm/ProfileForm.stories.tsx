import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ProfileForm } from "./ProfileForm.js";

const meta = {
  title: "Pages/ProfileForm",
  component: ProfileForm,
  args: {
    email: "alex@example.com",
    displayName: "Alex Morgan",
    locale: "en",
    saving: false,
    feedback: null,
    setDisplayName: fn(),
    setLocale: fn(),
    submit: fn((event) => event.preventDefault()),
  },
} satisfies Meta<typeof ProfileForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Saved: Story = { args: { feedback: { error: false, message: "Changes saved" } } };
export const Loading: Story = { args: { email: null } };
export const Failed: Story = { args: { feedback: { error: true, message: "Save failed" } } };
