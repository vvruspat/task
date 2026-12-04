"use client";
import { Badge, Button, Card, Flex, Text, TextField } from "@radix-ui/themes";
import type { IntegrationCatalogItem } from "@task/api-client";
import { ChevronRight, FolderOpen, Plug, Unplug } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";

export function IntegrationCatalog({
  catalog,
  error,
  pendingPluginKey,
  telegramConnectCommand,
  yandexRootPath,
  setYandexRootPath,
  getRootFolder,
  connectionLink,
  install,
  connectCloudDrive,
  createTelegramConnectCommand,
  configureGoogleDriveRoot,
  configureYandexDiskRoot,
  uninstall,
}: Readonly<{
  catalog: readonly IntegrationCatalogItem[];
  error: string | null;
  pendingPluginKey: string | null;
  telegramConnectCommand: string | null;
  yandexRootPath: string;
  setYandexRootPath: (value: string) => void;
  getRootFolder: (item: IntegrationCatalogItem) => { name: string } | null;
  connectionLink: (id: string, children: ReactNode) => ReactNode;
  install: (key: string) => void;
  connectCloudDrive: (item: IntegrationCatalogItem) => void;
  createTelegramConnectCommand: (item: IntegrationCatalogItem) => void;
  configureGoogleDriveRoot: (item: IntegrationCatalogItem) => void;
  configureYandexDiskRoot: (item: IntegrationCatalogItem) => void;
  uninstall: (item: IntegrationCatalogItem) => void;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <Flex direction="column" gap="3">
      {error !== null && <Text color="red">{error}</Text>}
      {catalog.map((item) => {
        const installed = item.installation !== null;
        const connected = item.installation?.status === "connected";
        const connectionError = item.installation?.status === "error";
        const reconnectGoogleDrive =
          item.pluginKey === "google-drive" && item.connections.length > 0;
        const canConnectCloudDrive =
          (item.pluginKey === "google-drive" || item.pluginKey === "yandex-disk") &&
          installed &&
          !connected;
        const canConnectTelegram = item.pluginKey === "telegram" && installed;
        const canConfigureGoogleDrive = item.pluginKey === "google-drive" && connected;
        const canConfigureYandexDisk = item.pluginKey === "yandex-disk" && connected;
        const telegramConnections =
          item.pluginKey === "telegram"
            ? item.connections.filter((connection) => connection.status === "connected")
            : [];
        const rootFolder = getRootFolder(item);
        const health = item.health;
        const subscriptionIssues =
          health === null ? 0 : health.subscriptions.expiredCount + health.subscriptions.errorCount;
        const pending = pendingPluginKey === item.pluginKey;
        return (
          <Card key={item.pluginKey}>
            <Flex align="center" gap="3" justify="between" wrap="wrap">
              <Flex direction="column" gap="1">
                <Flex align="center" gap="2">
                  <Text weight="bold">{item.name}</Text>
                  <Badge
                    color={
                      connectionError ? "red" : connected ? "green" : installed ? "amber" : "gray"
                    }
                  >
                    {connectionError
                      ? t("integrations.connectionError")
                      : connected
                        ? t("integrations.connected")
                        : installed
                          ? t("integrations.enabled")
                          : t("integrations.notEnabled")}
                  </Badge>
                </Flex>
                <Text color="gray" size="2">
                  {item.description}
                </Text>
                {health !== null && (
                  <Flex align="center" gap="2" wrap="wrap">
                    <Badge
                      color={
                        health.status === "healthy"
                          ? "green"
                          : health.status === "degraded"
                            ? "amber"
                            : health.status === "error"
                              ? "red"
                              : "gray"
                      }
                    >
                      {health.status === "healthy"
                        ? t("integrations.healthHealthy")
                        : health.status === "degraded"
                          ? t("integrations.healthDegraded")
                          : health.status === "error"
                            ? t("integrations.healthError")
                            : t("integrations.healthInactive")}
                    </Badge>
                    <Text color="gray" size="1">
                      {t("integrations.healthDiagnostics", {
                        activeSubscriptions: health.subscriptions.activeCount,
                        deadDeliveries: health.deliveries.deadCount,
                        failedWebhooks: health.webhooks.failedCount,
                        pendingDeliveries: health.deliveries.pendingCount,
                        subscriptionIssues,
                      })}
                    </Text>
                  </Flex>
                )}
                {item.installation?.lastError && (
                  <Text color="red" size="2">
                    {item.installation.lastError}
                  </Text>
                )}
                {reconnectGoogleDrive &&
                  (connectionError || (health?.deliveries.deadCount ?? 0) > 0) && (
                    <Text color="gray" size="2">
                      {t("integrations.reconnectHint")}
                    </Text>
                  )}
                {(canConfigureGoogleDrive || canConfigureYandexDisk) && (
                  <Text color="gray" size="2">
                    {rootFolder === null
                      ? t("integrations.rootFolderMissing")
                      : t("integrations.rootFolderSelected", { name: rootFolder.name })}
                  </Text>
                )}
                {item.pluginKey === "telegram" && telegramConnections.length > 0 && (
                  <Flex direction="column" gap="1">
                    <Text color="gray" size="2">
                      {t("integrations.telegramConnectedChats", {
                        count: telegramConnections.length,
                      })}
                    </Text>
                    <Flex direction="column" gap="1" align="start">
                      {telegramConnections.map((connection) => (
                        <Button asChild key={connection.id} size="1" variant="soft" color="gray">
                          {connectionLink(
                            connection.id,
                            <>
                              {connection.displayName ?? connection.providerAccountId}
                              <ChevronRight size={13} />
                            </>,
                          )}
                        </Button>
                      ))}
                    </Flex>
                  </Flex>
                )}
                {canConnectTelegram && telegramConnectCommand !== null && (
                  <Flex direction="column" gap="1">
                    <Text color="gray" size="2">
                      {t("integrations.telegramConnectInstruction")}
                    </Text>
                    <Text size="2" weight="bold">
                      {telegramConnectCommand}
                    </Text>
                  </Flex>
                )}
              </Flex>
              {canConnectCloudDrive ? (
                <Button
                  disabled={pendingPluginKey !== null}
                  onClick={() => void connectCloudDrive(item)}
                  size="1"
                  type="button"
                >
                  <Plug size={14} />
                  {pending
                    ? t("integrations.connecting")
                    : reconnectGoogleDrive
                      ? t("integrations.reconnect")
                      : t("integrations.connect")}
                </Button>
              ) : canConnectTelegram ? (
                <Button
                  disabled={pendingPluginKey !== null}
                  onClick={() => void createTelegramConnectCommand(item)}
                  size="1"
                  type="button"
                >
                  <Plug size={14} />
                  {pending
                    ? t("integrations.telegramPreparing")
                    : telegramConnections.length > 0
                      ? t("integrations.telegramConnectAnother")
                      : t("integrations.telegramConnect")}
                </Button>
              ) : canConfigureGoogleDrive ? (
                <Flex align="center" gap="2" wrap="wrap">
                  <Button
                    disabled={pendingPluginKey !== null}
                    onClick={() => void configureGoogleDriveRoot(item)}
                    size="1"
                    type="button"
                    variant="soft"
                  >
                    <FolderOpen size={14} />
                    {pending
                      ? t("integrations.openingPicker")
                      : rootFolder === null
                        ? t("integrations.selectRootFolder")
                        : t("integrations.changeRootFolder")}
                  </Button>
                  <Button
                    disabled={pendingPluginKey !== null}
                    onClick={() => void connectCloudDrive(item)}
                    size="1"
                    type="button"
                    variant="soft"
                  >
                    <Plug size={14} />
                    {pending ? t("integrations.connecting") : t("integrations.reconnect")}
                  </Button>
                </Flex>
              ) : canConfigureYandexDisk ? (
                <Flex align="center" gap="2" wrap="wrap">
                  <TextField.Root
                    aria-label={t("integrations.yandexFolderPath")}
                    disabled={pendingPluginKey !== null}
                    placeholder={t("integrations.yandexRootPathPlaceholder")}
                    size="1"
                    value={yandexRootPath}
                    onChange={(event) => setYandexRootPath(event.target.value)}
                  />
                  <Button
                    disabled={pendingPluginKey !== null || yandexRootPath.trim().length === 0}
                    onClick={() => void configureYandexDiskRoot(item)}
                    size="1"
                    type="button"
                    variant="soft"
                  >
                    <FolderOpen size={14} />
                    {pending
                      ? t("integrations.savingFolder")
                      : rootFolder === null
                        ? t("integrations.selectRootFolder")
                        : t("integrations.changeRootFolder")}
                  </Button>
                </Flex>
              ) : installed && !connected ? (
                <Button
                  color="red"
                  disabled={pendingPluginKey !== null}
                  onClick={() => void uninstall(item)}
                  size="1"
                  type="button"
                  variant="soft"
                >
                  <Unplug size={14} />
                  {pending ? t("integrations.removing") : t("integrations.remove")}
                </Button>
              ) : !installed ? (
                <Button
                  disabled={pendingPluginKey !== null}
                  onClick={() => void install(item.pluginKey)}
                  size="1"
                  type="button"
                >
                  <Plug size={14} />
                  {pending ? t("integrations.enabling") : t("integrations.enable")}
                </Button>
              ) : null}
            </Flex>
          </Card>
        );
      })}
    </Flex>
  );
}
