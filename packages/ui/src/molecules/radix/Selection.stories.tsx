import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CheckboxCards,
  CheckboxGroup,
  RadioCards,
  RadioGroup,
  SegmentedControl,
  TabNav,
  Tabs,
} from "../../index.js";

const meta = { title: "Molecules/Radix/Selection" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const CheckboxCardsExample: Story = {
  name: "CheckboxCards",
  render: () => (
    <CheckboxCards.Root defaultValue={["board"]}>
      <CheckboxCards.Item value="board">Board</CheckboxCards.Item>
      <CheckboxCards.Item value="list">List</CheckboxCards.Item>
    </CheckboxCards.Root>
  ),
};
export const CheckboxGroupExample: Story = {
  name: "CheckboxGroup",
  render: () => (
    <CheckboxGroup.Root defaultValue={["name"]}>
      <CheckboxGroup.Item value="name">Name</CheckboxGroup.Item>
      <CheckboxGroup.Item value="due">Due date</CheckboxGroup.Item>
    </CheckboxGroup.Root>
  ),
};
export const RadioCardsExample: Story = {
  name: "RadioCards",
  render: () => (
    <RadioCards.Root defaultValue="table">
      <RadioCards.Item value="table">Table</RadioCards.Item>
      <RadioCards.Item value="matrix">Matrix</RadioCards.Item>
    </RadioCards.Root>
  ),
};
export const RadioGroupExample: Story = {
  name: "RadioGroup",
  render: () => (
    <RadioGroup.Root defaultValue="team">
      <RadioGroup.Item value="team">Team</RadioGroup.Item>
      <RadioGroup.Item value="private">Private</RadioGroup.Item>
    </RadioGroup.Root>
  ),
};
export const SegmentedControlExample: Story = {
  name: "SegmentedControl",
  render: () => (
    <SegmentedControl.Root defaultValue="board">
      <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
      <SegmentedControl.Item value="table">Table</SegmentedControl.Item>
    </SegmentedControl.Root>
  ),
};
export const TabsExample: Story = {
  name: "Tabs",
  render: () => (
    <Tabs.Root defaultValue="tasks">
      <Tabs.List>
        <Tabs.Trigger value="tasks">Tasks</Tabs.Trigger>
        <Tabs.Trigger value="members">Members</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="tasks">Project issues</Tabs.Content>
      <Tabs.Content value="members">Project members</Tabs.Content>
    </Tabs.Root>
  ),
};
export const TabNavExample: Story = {
  name: "TabNav",
  render: () => (
    <TabNav.Root>
      <TabNav.Link href="#tasks" active>
        Tasks
      </TabNav.Link>
      <TabNav.Link href="#members">Members</TabNav.Link>
    </TabNav.Root>
  ),
};
