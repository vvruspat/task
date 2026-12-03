import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AlertDialog,
  Button,
  Card,
  ContextMenu,
  Dialog,
  DropdownMenu,
  HoverCard,
  Link,
  Popover,
  Tooltip,
} from "../../index.js";

const meta = { title: "Molecules/Radix/Overlays" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const DialogExample: Story = {
  name: "Dialog",
  render: () => (
    <Dialog.Root>
      <Dialog.Trigger>
        <Button>Edit name</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>Edit name</Dialog.Title>
        <Dialog.Description>Set a project name</Dialog.Description>
        <Dialog.Close>
          <Button>Close</Button>
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Root>
  ),
};
export const AlertDialogExample: Story = {
  name: "AlertDialog",
  render: () => (
    <AlertDialog.Root>
      <AlertDialog.Trigger>
        <Button>Archive</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content>
        <AlertDialog.Title>Archive project?</AlertDialog.Title>
        <AlertDialog.Description>Archived projects are hidden.</AlertDialog.Description>
        <AlertDialog.Cancel>
          <Button>Cancel</Button>
        </AlertDialog.Cancel>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ),
};
export const PopoverExample: Story = {
  name: "Popover",
  render: () => (
    <Popover.Root>
      <Popover.Trigger>
        <Button>Options</Button>
      </Popover.Trigger>
      <Popover.Content>Task options</Popover.Content>
    </Popover.Root>
  ),
};
export const DropdownMenuExample: Story = {
  name: "DropdownMenu",
  render: () => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <Button>Actions</Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Item>Edit</DropdownMenu.Item>
        <DropdownMenu.Item>Archive</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
};
export const ContextMenuExample: Story = {
  name: "ContextMenu",
  render: () => (
    <ContextMenu.Root>
      <ContextMenu.Trigger>
        <Card>Right-click this task</Card>
      </ContextMenu.Trigger>
      <ContextMenu.Content>
        <ContextMenu.Item>Open task</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
  ),
};
export const HoverCardExample: Story = {
  name: "HoverCard",
  render: () => (
    <HoverCard.Root>
      <HoverCard.Trigger>
        <Link href="#member">Alex</Link>
      </HoverCard.Trigger>
      <HoverCard.Content>Project owner</HoverCard.Content>
    </HoverCard.Root>
  ),
};
export const TooltipExample: Story = {
  name: "Tooltip",
  render: () => (
    <Tooltip content="Assign task">
      <Button>Assign</Button>
    </Tooltip>
  ),
};
