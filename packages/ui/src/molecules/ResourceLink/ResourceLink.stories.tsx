import type { Meta, StoryObj } from "@storybook/react-vite";
import { ResourceLink } from "./ResourceLink.js";

const meta = {
  title: "Molecules/ResourceLink",
  component: ResourceLink,
  args: { label: "Project brief", href: "https://example.com/brief" },
} satisfies Meta<typeof ResourceLink>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
