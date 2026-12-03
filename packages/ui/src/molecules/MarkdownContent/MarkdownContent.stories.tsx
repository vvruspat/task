import type { Meta, StoryObj } from "@storybook/react-vite";
import { MarkdownContent } from "./MarkdownContent.js";

const meta = {
  title: "Molecules/MarkdownContent",
  component: MarkdownContent,
  args: {
    value:
      "## Release notes\n\n- [x] Review changes\n- [ ] Publish the [guide](https://example.com/guide)",
  },
} satisfies Meta<typeof MarkdownContent>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const PlainLinks: Story = { args: { renderLinks: false } };
export const Empty: Story = { args: { value: null } };
