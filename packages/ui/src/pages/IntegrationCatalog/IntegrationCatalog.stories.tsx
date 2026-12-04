import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { integration } from "../../../.storybook/fixtures.js";
import { IntegrationCatalog } from "./IntegrationCatalog.js";

const meta = {
  title: "Pages/IntegrationCatalog",
  component: IntegrationCatalog,
  args: {
    catalog: [integration],
    error: null,
    pendingPluginKey: null,
    telegramConnectCommand: null,
    yandexRootPath: "",
    getRootFolder: () => null,
    connectionLink: (id, children) => <a href={"#" + id}>{children}</a>,
    install: fn(),
    connectCloudDrive: fn(),
    createTelegramConnectCommand: fn(),
    configureGoogleDriveRoot: fn(),
    configureYandexDiskRoot: fn(),
    uninstall: fn(),
    setYandexRootPath: fn(),
  },
} satisfies Meta<typeof IntegrationCatalog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Pending: Story = { args: { pendingPluginKey: "telegram" } };
export const SaveError: Story = { args: { error: "The integration is unavailable." } };
