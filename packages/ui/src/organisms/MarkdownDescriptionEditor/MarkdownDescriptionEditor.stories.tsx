import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { MarkdownDescriptionEditor } from "./MarkdownDescriptionEditor.js";

const meta = {
  title: "Organisms/MarkdownDescriptionEditor",
  component: MarkdownDescriptionEditor,
  args: {
    ariaLabel: "Edit description",
    emptyText: "Add a description",
    saveError: "Save failed",
    value: "Read the **brief**",
    onSave: fn(async () => {}),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <MarkdownDescriptionEditor
        {...args}
        onSave={async (value) => {
          await args.onSave(value);
          update({ value });
        }}
      />
    );
  },
} satisfies Meta<typeof MarkdownDescriptionEditor>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { value: null } };
export const SaveFailure: Story = {
  args: {
    onSave: fn(async (): Promise<void> => {
      throw new Error("Save failed");
    }),
  },
};
