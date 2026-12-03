import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { DeletionPanel } from "./DeletionPanel.js";

const meta = {
  title: "Organisms/DeletionPanel",
  component: DeletionPanel,
  args: {
    name: "Studio",
    title: "Delete project",
    description: "Delete this project and its issues.",
    dialogTitle: "Delete Studio?",
    instruction: "Type Studio to confirm.",
    inputLabel: "Project name",
    cancelLabel: "Cancel",
    confirmLabel: "Delete forever",
    pendingLabel: "Deleting…",
    errorLabel: "Unable to delete",
    onConfirm: fn(async () => {}),
  },
} satisfies Meta<typeof DeletionPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(page.getByRole("button", { name: "Delete project" }));
    const dialog = within(await page.findByRole("alertdialog"));
    await expect(dialog.getByRole("button", { name: "Delete forever" })).toBeDisabled();
    await userEvent.type(dialog.getByRole("textbox"), "Studio");
    await expect(dialog.getByRole("button", { name: "Delete forever" })).toBeEnabled();
    await userEvent.click(dialog.getByRole("button", { name: "Cancel" }));
  },
};
export const Failed: Story = {
  args: {
    onConfirm: fn(async (): Promise<void> => {
      throw new Error("Unable to delete");
    }),
  },
};
