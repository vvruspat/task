import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AccessibleIcon,
  Avatar,
  Badge,
  Button,
  ChevronDownIcon,
  Flex,
  IconButton,
  Link,
  ThickCheckIcon,
  ThickChevronRightIcon,
  ThickDividerHorizontalIcon,
} from "../../index.js";

const meta = { title: "Atoms/Radix/Actions" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const ButtonExample: Story = {
  name: "Button",
  render: () => (
    <Flex gap="2">
      <Button>Save</Button>
      <Button variant="soft">Cancel</Button>
      <Button disabled>Saving</Button>
    </Flex>
  ),
};
export const IconButtonExample: Story = {
  name: "IconButton",
  render: () => <IconButton aria-label="Add task">+</IconButton>,
};
export const LinkExample: Story = {
  name: "Link",
  render: () => <Link href="#project">Open project</Link>,
};
export const BadgeExample: Story = {
  name: "Badge",
  render: () => (
    <Flex gap="2">
      <Badge color="green">Done</Badge>
      <Badge color="orange">In progress</Badge>
    </Flex>
  ),
};
export const AvatarExample: Story = { name: "Avatar", render: () => <Avatar fallback="AS" /> };
export const IconsExample: Story = {
  name: "Icons",
  render: () => (
    <Flex gap="3">
      <AccessibleIcon label="Checked">
        <ThickCheckIcon />
      </AccessibleIcon>
      <ChevronDownIcon />
      <ThickChevronRightIcon />
      <ThickDividerHorizontalIcon />
    </Flex>
  ),
};
