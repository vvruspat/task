import { Button } from "@radix-ui/themes";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Link as LinkIcon } from "lucide-react";
import { ConnectionCard } from "./ConnectionCard.js";

const meta = {
  title: "Templates/ConnectionCard",
  component: ConnectionCard,
  args: { title: "Connect workspace", icon: <LinkIcon />, children: <Button>Connect</Button> },
} satisfies Meta<typeof ConnectionCard>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
