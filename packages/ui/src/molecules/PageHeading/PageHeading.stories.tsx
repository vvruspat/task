import { Button } from "@radix-ui/themes";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageHeading } from "./PageHeading.js";

const meta = {
  component: PageHeading,
  title: "Molecules/PageHeading",
  args: { title: "Projects", description: "Projects in this workspace." },
} satisfies Meta<typeof PageHeading>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const WithAction: Story = { args: { action: <Button>Create</Button> } };
