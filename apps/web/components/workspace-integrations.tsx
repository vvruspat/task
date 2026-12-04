"use client";

import type { IntegrationCatalogItem } from "@task/api-client";
import { IntegrationCatalog, Text } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import Link from "next/link";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { selectGoogleDriveFolder } from "../lib/google-drive-picker";
import { isApiFailure } from "../lib/workspace-contracts";
import {
  isGoogleDrivePickerSession,
  isGoogleDriveRootFolder,
  isIntegrationCatalog,
  isTelegramConnectToken,
  isWorkspaceIntegration,
  isYandexDiskRootFolder,
  readGoogleDriveRootFolderConfig,
  readYandexDiskRootFolderConfig,
} from "../lib/workspace-integrations";
import { workspaceTelegramChatSettingsHref } from "../lib/workspace-url";

export function WorkspaceIntegrations({
  workspaceId,
  workspaceSlug,
}: Readonly<{ workspaceId: string; workspaceSlug: string }>): ReactNode {
  const { t } = useI18n();
  const [catalog, setCatalog] = useState<IntegrationCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingPluginKey, setPendingPluginKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [telegramConnectCommand, setTelegramConnectCommand] = useState<string | null>(null);
  const [yandexRootPath, setYandexRootPath] = useState("disk:/tAsk");

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    setTelegramConnectCommand(null);
    try {
      const response = await fetch(
        `/api/workspace/integrations?workspaceId=${encodeURIComponent(workspaceId)}`,
        { cache: "no-store" },
      );
      const body: unknown = await response.json();
      if (!response.ok || isApiFailure(body)) {
        setError(isApiFailure(body) ? body.error : t("integrations.loadError"));
      } else if (isIntegrationCatalog(body)) {
        setCatalog(body);
        const yandexIntegration = body.find((item) => item.pluginKey === "yandex-disk");
        if (
          yandexIntegration?.installation !== null &&
          yandexIntegration?.installation !== undefined
        ) {
          const configuredRoot = readYandexDiskRootFolderConfig(yandexIntegration.installation);
          if (configuredRoot !== null) setYandexRootPath(configuredRoot.path);
        }
        setError(null);
      } else {
        setError(t("workspace.invalidResponse"));
      }
    } catch (_error: unknown) {
      setError(t("integrations.loadError"));
    } finally {
      setLoading(false);
    }
  }, [t, workspaceId]);

  useEffect(() => {
    void load();
  }, [load]);

  const install = async (pluginKey: string): Promise<void> => {
    setPendingPluginKey(pluginKey);
    try {
      const response = await fetch("/api/workspace/integrations", {
        body: JSON.stringify({ pluginKey, workspaceId }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const body: unknown = await response.json();
      if (!response.ok || isApiFailure(body)) {
        setError(isApiFailure(body) ? body.error : t("integrations.enableError"));
      } else if (isWorkspaceIntegration(body)) {
        setCatalog((current) =>
          current.map((item) =>
            item.pluginKey === body.pluginKey ? { ...item, installation: body } : item,
          ),
        );
        setError(null);
      }
    } catch (_error: unknown) {
      setError(t("integrations.enableError"));
    } finally {
      setPendingPluginKey(null);
    }
  };

  const uninstall = async (item: IntegrationCatalogItem): Promise<void> => {
    if (item.installation === null) return;
    setPendingPluginKey(item.pluginKey);
    try {
      const response = await fetch("/api/workspace/integrations", {
        body: JSON.stringify({ integrationId: item.installation.id, workspaceId }),
        headers: { "content-type": "application/json" },
        method: "DELETE",
      });
      const body: unknown = await response.json();
      if (!response.ok || isApiFailure(body)) {
        setError(isApiFailure(body) ? body.error : t("integrations.removeError"));
      } else if (isWorkspaceIntegration(body)) {
        setCatalog((current) =>
          current.map((candidate) =>
            candidate.pluginKey === item.pluginKey
              ? { ...candidate, installation: null }
              : candidate,
          ),
        );
        setError(null);
      }
    } catch (_error: unknown) {
      setError(t("integrations.removeError"));
    } finally {
      setPendingPluginKey(null);
    }
  };

  const connectCloudDrive = async (item: IntegrationCatalogItem): Promise<void> => {
    if (item.installation === null) return;
    setPendingPluginKey(item.pluginKey);
    try {
      const response = await fetch("/api/workspace/integrations/connect", {
        body: JSON.stringify({
          integrationId: item.installation.id,
          pluginKey: item.pluginKey,
          workspaceId,
        }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const body: unknown = await response.json();
      if (!response.ok || isApiFailure(body)) {
        setError(isApiFailure(body) ? body.error : t("integrations.connectError"));
      } else if (isGoogleDriveAuthorizationStart(body)) {
        window.location.assign(body.authorizationUrl);
      } else {
        setError(t("workspace.invalidResponse"));
      }
    } catch (_error: unknown) {
      setError(t("integrations.connectError"));
    } finally {
      setPendingPluginKey(null);
    }
  };

  const configureYandexDiskRoot = async (item: IntegrationCatalogItem): Promise<void> => {
    if (item.installation === null || yandexRootPath.trim().length === 0) return;
    setPendingPluginKey(item.pluginKey);
    try {
      const response = await fetch("/api/workspace/integrations/yandex-disk/root-folder", {
        body: JSON.stringify({
          integrationId: item.installation.id,
          path: yandexRootPath.trim(),
          workspaceId,
        }),
        headers: { "content-type": "application/json" },
        method: "PUT",
      });
      const body: unknown = await response.json();
      if (!response.ok || isApiFailure(body)) {
        setError(isApiFailure(body) ? body.error : t("integrations.yandexRootFolderError"));
        return;
      }
      if (!isYandexDiskRootFolder(body)) {
        setError(t("workspace.invalidResponse"));
        return;
      }
      setYandexRootPath(body.path);
      setCatalog((current) =>
        current.map((candidate) =>
          candidate.pluginKey === item.pluginKey && candidate.installation !== null
            ? {
                ...candidate,
                installation: {
                  ...candidate.installation,
                  config: { ...candidate.installation.config, rootFolder: body },
                },
              }
            : candidate,
        ),
      );
      setError(null);
    } catch (_error: unknown) {
      setError(t("integrations.yandexRootFolderError"));
    } finally {
      setPendingPluginKey(null);
    }
  };

  const configureGoogleDriveRoot = async (item: IntegrationCatalogItem): Promise<void> => {
    if (item.installation === null) return;
    setPendingPluginKey(item.pluginKey);
    try {
      const sessionResponse = await fetch(
        "/api/workspace/integrations/google-drive/picker-session",
        {
          body: JSON.stringify({ integrationId: item.installation.id, workspaceId }),
          cache: "no-store",
          headers: { "content-type": "application/json" },
          method: "POST",
        },
      );
      const sessionBody: unknown = await sessionResponse.json();
      if (!sessionResponse.ok || isApiFailure(sessionBody)) {
        setError(isApiFailure(sessionBody) ? sessionBody.error : t("integrations.rootFolderError"));
        return;
      }
      if (!isGoogleDrivePickerSession(sessionBody)) {
        setError(t("workspace.invalidResponse"));
        return;
      }
      const folderId = await selectGoogleDriveFolder(sessionBody);
      if (folderId === null) return;
      const saveResponse = await fetch("/api/workspace/integrations/google-drive/root-folder", {
        body: JSON.stringify({
          folderId,
          integrationId: item.installation.id,
          workspaceId,
        }),
        headers: { "content-type": "application/json" },
        method: "PUT",
      });
      const saveBody: unknown = await saveResponse.json();
      if (!saveResponse.ok || isApiFailure(saveBody)) {
        setError(isApiFailure(saveBody) ? saveBody.error : t("integrations.rootFolderError"));
        return;
      }
      if (!isGoogleDriveRootFolder(saveBody)) {
        setError(t("workspace.invalidResponse"));
        return;
      }
      setCatalog((current) =>
        current.map((candidate) =>
          candidate.pluginKey === item.pluginKey && candidate.installation !== null
            ? {
                ...candidate,
                installation: {
                  ...candidate.installation,
                  config: { ...candidate.installation.config, rootFolder: saveBody },
                },
              }
            : candidate,
        ),
      );
      setError(null);
    } catch (_error: unknown) {
      setError(t("integrations.rootFolderError"));
    } finally {
      setPendingPluginKey(null);
    }
  };

  const createTelegramConnectCommand = async (item: IntegrationCatalogItem): Promise<void> => {
    if (item.installation === null) return;
    setPendingPluginKey(item.pluginKey);
    try {
      const response = await fetch("/api/workspace/integrations/telegram/connect-token", {
        body: JSON.stringify({ integrationId: item.installation.id, workspaceId }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const body: unknown = await response.json();
      if (!response.ok || isApiFailure(body)) {
        setError(isApiFailure(body) ? body.error : t("integrations.telegramConnectError"));
        return;
      }
      if (!isTelegramConnectToken(body)) {
        setError(t("workspace.invalidResponse"));
        return;
      }
      setTelegramConnectCommand(body.command);
      setCatalog((current) =>
        current.map((candidate) =>
          candidate.pluginKey === item.pluginKey && candidate.installation !== null
            ? {
                ...candidate,
                installation:
                  candidate.installation.status === "connected"
                    ? candidate.installation
                    : { ...candidate.installation, status: "authorizing" },
              }
            : candidate,
        ),
      );
      setError(null);
    } catch (_error: unknown) {
      setError(t("integrations.telegramConnectError"));
    } finally {
      setPendingPluginKey(null);
    }
  };

  if (loading) return <Text color="gray">{t("integrations.loading")}</Text>;

  return (
    <IntegrationCatalog
      catalog={catalog}
      error={error}
      pendingPluginKey={pendingPluginKey}
      telegramConnectCommand={telegramConnectCommand}
      yandexRootPath={yandexRootPath}
      setYandexRootPath={setYandexRootPath}
      getRootFolder={(item) =>
        item.installation === null
          ? null
          : item.pluginKey === "yandex-disk"
            ? readYandexDiskRootFolderConfig(item.installation)
            : readGoogleDriveRootFolderConfig(item.installation)
      }
      connectionLink={(id, children) => (
        <Link href={workspaceTelegramChatSettingsHref(workspaceSlug, id)}>{children}</Link>
      )}
      install={install}
      connectCloudDrive={connectCloudDrive}
      createTelegramConnectCommand={createTelegramConnectCommand}
      configureGoogleDriveRoot={configureGoogleDriveRoot}
      configureYandexDiskRoot={configureYandexDiskRoot}
      uninstall={uninstall}
    />
  );
}

function isGoogleDriveAuthorizationStart(value: unknown): value is { authorizationUrl: string } {
  if (typeof value !== "object" || value === null || !("authorizationUrl" in value)) return false;
  return (
    typeof value.authorizationUrl === "string" && value.authorizationUrl.startsWith("https://")
  );
}
