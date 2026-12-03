import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FilePanel } from "./FilePanel.js";

const meta = {
  title: "Organisms/FilePanel",
  component: FilePanel,
  args: {
    labels: {
      loading: "Loading…",
      choose: "Choose files",
      dropHint: "Drop files here",
      dropLabel: "Upload files",
      dropNow: "Release to upload",
      empty: "No files",
      refresh: "Refresh",
      title: "Attachments",
      uploading: "Uploading…",
    },
    files: [
      {
        key: "brief",
        label: "Brief.pdf",
        href: "https://example.com/brief",
        badge: { color: "blue", label: "Google Drive" },
      },
    ],
    loading: false,
    uploading: false,
    error: null,
    onUpload: fn(async () => {}),
    onRefresh: fn(),
  },
} satisfies Meta<typeof FilePanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { files: [] } };
export const Loading: Story = { args: { loading: true, files: [] } };
export const Uploading: Story = { args: { uploading: true } };
export const Failed: Story = { args: { error: "Upload failed" } };
