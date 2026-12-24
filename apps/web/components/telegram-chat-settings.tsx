"use client";

import type { IntegrationCatalogItem, WorkspaceIntegrationConnection } from "@task/api-client";
import { ChatSettings, Text } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import Link from "next/link";
import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import { useWorkspaceData } from "../lib/use-workspace-data";
import { isApiFailure } from "../lib/workspace-contracts";
import {
  isIntegrationCatalog,
  isWorkspaceIntegrationConnection,
} from "../lib/workspace-integrations";
import { workspacePageHref } from "../lib/workspace-url";

type SaveState = "idle" | "saving" | "saved";

export function TelegramChatSettings({
  connectionId,
}: Readonly<{ connectionId: string }>): ReactNode {
  const { t } = useI18n();
  const { data, loading: workspaceLoading } = useWorkspaceData();
  const [integration, setIntegration] = useState<IntegrationCatalogItem | null>(null);
  const [connection, setConnection] = useState<WorkspaceIntegrationConnection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const load = useCallback(async (): Promise<void> => {
    if (data === null) return;
    setLoading(true);
    try {
      const response = await fetch(
        `/api/workspace/integrations?workspaceId=${encodeURIComponent(data.workspace.id)}`,
        { cache: "no-store" },
      );
      const body: unknown = await response.json();
      if (!response.ok || isApiFailure(body)) {
        setError(isApiFailure(body) ? body.error : t("integrations.loadError"));
        return;
      }
      if (!isIntegrationCatalog(body)) {
        setError(t("workspace.invalidResponse"));
        return;
      }
      const telegramIntegration = body.find((item) => item.pluginKey === "telegram") ?? null;
      const telegramConnection =
        telegramIntegration?.connections.find((item) => item.id === connectionId) ?? null;
      setIntegration(telegramIntegration);
      setConnection(telegramConnection);
      setError(telegramConnection === null ? t("integrations.telegramChatNotFound") : null);
    } catch (_error: unknown) {
      setError(t("integrations.loadError"));
    } finally {
      setLoading(false);
    }
  }, [connectionId, data, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateSettings = async (
    checked: boolean,
    monitorProjectIds?: string[],
    preserveMonitorRules?: boolean,
  ): Promise<void> => {
    if (
      data === null ||
      integration === null ||
      integration.installation === null ||
      connection === null
    ) {
      return;
    }
    const previous = connection;
    setConnection({
      ...connection,
      telegramSettings: {
        ...connection.telegramSettings,
        conversationHistoryAccess: checked,
        monitorProjectIds: checked
          ? (monitorProjectIds ?? connection.telegramSettings?.monitorProjectIds ?? [])
          : [],
      },
    });
    setSaveState("saving");
    setError(null);
    try {
      const response = await fetch("/api/workspace/integrations/telegram/chat-settings", {
        body: JSON.stringify({
          connectionId: connection.id,
          conversationHistoryAccess: checked,
          monitorProjectIds,
          preserveMonitorRules,
          integrationId: integration.installation.id,
          workspaceId: data.workspace.id,
        }),
        headers: { "content-type": "application/json" },
        method: "PATCH",
      });
      const body: unknown = await response.json();
      if (!response.ok || isApiFailure(body)) {
        setConnection(previous);
        setError(
          isApiFailure(body) ? body.error : t("integrations.telegramHistoryAccessSaveError"),
        );
        setSaveState("idle");
        return;
      }
      if (!isWorkspaceIntegrationConnection(body)) {
        setConnection(previous);
        setError(t("workspace.invalidResponse"));
        setSaveState("idle");
        return;
      }
      setConnection(body);
      setSaveState("saved");
    } catch (_error: unknown) {
      setConnection(previous);
      setError(t("integrations.telegramHistoryAccessSaveError"));
      setSaveState("idle");
    }
  };

  if (workspaceLoading || loading) {
    return <Text color="gray">{t("integrations.loading")}</Text>;
  }

  const chatName = connection?.displayName ?? connection?.providerAccountId ?? "Telegram";
  const integrationsHref =
    data === null
      ? "/settings/integrations"
      : workspacePageHref(data.workspace.slug, "settings/integrations");

  return (
    <ChatSettings
      backLink={(children) => <Link href={integrationsHref}>{children}</Link>}
      chatName={chatName}
      error={error}
      checked={
        connection === null
          ? null
          : (connection.telegramSettings?.conversationHistoryAccess ?? false)
      }
      saveState={saveState}
      updateHistoryAccess={updateSettings}
      projects={[...(data?.projects ?? []), ...(data?.leftProjects ?? [])]}
      monitorConfigured={connection?.telegramSettings?.monitorConfigured ?? false}
      monitorProjectIds={connection?.telegramSettings?.monitorProjectIds ?? []}
      updateMonitorProjects={(ids) => void updateSettings(true, ids, true)}
      stopMonitoring={() => void updateSettings(true, [])}
    />
  );
}
