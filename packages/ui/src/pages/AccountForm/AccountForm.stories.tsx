import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AccountForm } from "./AccountForm.js";

const meta = {
  title: "Pages/AccountForm",
  component: AccountForm,
  args: {
    register: false,
    email: "",
    emailReadOnly: false,
    submitting: false,
    error: null,
    setEmail: fn(),
    submit: fn((event) => event.preventDefault()),
    accountLink: <a href="#register">Create account</a>,
  },
} satisfies Meta<typeof AccountForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Register: Story = { args: { register: true } };
export const Invited: Story = { args: { email: "designer@example.com", emailReadOnly: true } };
export const Failed: Story = { args: { error: "Invalid email or password" } };
