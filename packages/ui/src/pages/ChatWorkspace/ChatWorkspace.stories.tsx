import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { ChatWorkspace } from "./ChatWorkspace.js";

const meta = {
  title: "Pages/ChatWorkspace",
  component: ChatWorkspace,
  args: {
    query: "",
    chats: [{ id: "plan", title: "Plan the release" }],
    selectedChatId: "plan",
    editingChatId: null,
    title: "Plan the release",
    error: null,
    loading: false,
    conversation: <p>What should we ship next?</p>,
    setQuery: fn(),
    setEditingChatId: fn(),
    selectChat: fn(),
    startNewChat: fn(),
    deleteChat: fn(),
    renameChat: fn(),
    onClose: fn(),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <ChatWorkspace
        {...args}
        setQuery={(value) => {
          args.setQuery(value);
          update({ query: value });
        }}
        setEditingChatId={(value) => {
          args.setEditingChatId(value);
          update({ editingChatId: value });
        }}
        selectChat={(value) => {
          args.selectChat(value);
          update({ selectedChatId: value });
        }}
      />
    );
  },
} satisfies Meta<typeof ChatWorkspace>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Loading: Story = { args: { loading: true } };
export const Empty: Story = { args: { chats: [], selectedChatId: null, conversation: null } };
export const SaveError: Story = { args: { error: "Unable to load this conversation." } };
