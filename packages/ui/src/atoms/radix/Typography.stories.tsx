import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Blockquote,
  Button,
  Code,
  Em,
  Heading,
  Kbd,
  Quote,
  Strong,
  Text,
  VisuallyHidden,
} from "../../index.js";

const meta = { title: "Atoms/Radix/Typography" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const HeadingExample: Story = {
  name: "Heading",
  render: () => <Heading>Workspace settings</Heading>,
};
export const TextExample: Story = { name: "Text", render: () => <Text>Project members</Text> };
export const InlineTextExample: Story = {
  name: "InlineText",
  render: () => (
    <Text>
      <Strong>Review</Strong> the <Em>draft</Em> before pressing <Kbd>Enter</Kbd>. Use{" "}
      <Code>task.id</Code> for the <Quote>Issue</Quote> column.
    </Text>
  ),
};
export const BlockquoteExample: Story = {
  name: "Blockquote",
  render: () => <Blockquote>Ship the smallest complete change.</Blockquote>,
};
export const VisuallyHiddenExample: Story = {
  name: "VisuallyHidden",
  render: () => (
    <Button>
      <VisuallyHidden>Add task</VisuallyHidden>+
    </Button>
  ),
};
