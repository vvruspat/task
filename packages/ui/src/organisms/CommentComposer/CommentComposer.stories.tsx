import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { member } from "../../../.storybook/fixtures.js";
import { CommentComposer } from "./CommentComposer.js";

const meta = {
  title: "Organisms/CommentComposer",
  component: CommentComposer,
  args: {
    autoFocus: false,
    comment: "Ready for review",
    members: [member],
    mentionedUserIds: [],
    placeholder: "Add a comment",
    submitting: false,
    onCancel: fn(),
    onChange: fn(),
    onSubmit: fn(async () => {}),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <CommentComposer
        {...args}
        onChange={(comment, mentionedUserIds) => update({ comment, mentionedUserIds })}
      />
    );
  },
} satisfies Meta<typeof CommentComposer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { comment: "" } };
export const Sending: Story = { args: { submitting: true } };
