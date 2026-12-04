import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { activity, bootstrap } from "../../../.storybook/fixtures.js";
import { TaskTimeline } from "./TaskTimeline.js";

const meta = {
  title: "Organisms/TaskTimeline",
  component: TaskTimeline,
  args: {
    historyExpanded: false,
    setHistoryExpanded: fn(),
    data: bootstrap,
    events: [activity],
    comments: [],
    loading: false,
    submitting: false,
    subscribed: false,
    subscriptionLoading: false,
    replyingToId: null,
    comment: "",
    mentionedUserIds: [],
    error: null,
    toggleSubscription: fn(),
    setReplyingToId: fn(),
    setComment: fn(),
    setMentionedUserIds: fn(),
    submitComment: fn(async () => {}),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <TaskTimeline
        {...args}
        setComment={(value) => {
          args.setComment(value);
          update({ comment: value });
        }}
        setMentionedUserIds={(value) => {
          args.setMentionedUserIds(value);
          update({ mentionedUserIds: value });
        }}
        setReplyingToId={(value) => {
          args.setReplyingToId(value);
          update({ replyingToId: value });
        }}
      />
    );
  },
} satisfies Meta<typeof TaskTimeline>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Loading: Story = { args: { loading: true, events: [] } };
export const SaveError: Story = { args: { error: "Unable to load the activity." } };
