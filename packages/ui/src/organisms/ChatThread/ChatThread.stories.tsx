import { useLocalRuntime } from "@assistant-ui/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps, ReactNode } from "react";
import { ChatThread } from "./ChatThread.js";

type ExampleProps = Omit<ComponentProps<typeof ChatThread>, "runtime"> & { populated: boolean };
function Example({ populated, ...args }: ExampleProps): ReactNode {
  const runtime = useLocalRuntime(
    {
      async run() {
        return { content: [{ type: "text", text: "The release checklist is ready." }] };
      },
    },
    {
      initialMessages: populated
        ? [
            { role: "user", content: "Prepare the next release." },
            { role: "assistant", content: "Review the changes, then publish the release." },
          ]
        : [],
    },
  );
  return <ChatThread {...args} runtime={runtime} />;
}
const meta = {
  title: "Organisms/ChatThread",
  component: Example,
  args: { populated: true, activities: [], startedAt: null, completedAt: null },
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Conversation: Story = {};
export const Empty: Story = { args: { populated: false } };
export const Completed: Story = {
  args: {
    activities: [{ id: "run", state: "complete", label: "Loaded release checklist" }],
    startedAt: 1000,
    completedAt: 3500,
  },
};
