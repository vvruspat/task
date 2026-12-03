"use client";

import type { TelegramBrowserConnectPreview, TelegramBrowserConnectResult } from "@task/api-client";
import { TelegramConnectionScreen } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  isTelegramBrowserConnectPreview,
  isTelegramBrowserConnectResult,
} from "../lib/telegram-browser-connect";
import { isApiFailure } from "../lib/workspace-contracts";

export function TelegramBrowserConnect({ token }: Readonly<{ token: string }>): ReactNode {
  const { t } = useI18n();
  const [authData, setAuthData] = useState<string | null>(null);
  const [preview, setPreview] = useState<TelegramBrowserConnectPreview | null>(null);
  const [result, setResult] = useState<TelegramBrowserConnectResult | null>(null);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const signedAuthData = window.location.search.slice(1);
    if (signedAuthData.length === 0) {
      setError(t("telegramConnect.invalidLink"));
      return;
    }
    setAuthData(signedAuthData);
    let active = true;
    void fetch(`/api/integrations/telegram/browser-connect/${encodeURIComponent(token)}`, {
      body: JSON.stringify({ action: "preview", authData: signedAuthData }),
      headers: { "content-type": "application/json" },
      method: "POST",
    })
      .then(async (response): Promise<void> => {
        const body: unknown = await response.json();
        if (!active) return;
        if (!response.ok || isApiFailure(body)) {
          setError(isApiFailure(body) ? body.error : t("telegramConnect.previewError"));
          return;
        }
        if (!isTelegramBrowserConnectPreview(body)) {
          setError(t("telegramConnect.invalidResponse"));
          return;
        }
        setPreview(body);
        if (body.mode === "connect_chat" && body.workspaces.length === 1) {
          setSelectedWorkspaceId(body.workspaces[0]?.id ?? "");
        }
      })
      .catch(() => {
        if (active) setError(t("telegramConnect.previewError"));
      });
    return () => {
      active = false;
    };
  }, [t, token]);

  const complete = async (): Promise<void> => {
    if (authData === null || preview === null) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/integrations/telegram/browser-connect/${encodeURIComponent(token)}`,
        {
          body: JSON.stringify({
            action: "complete",
            authData,
            ...(preview.mode === "connect_chat" ? { workspaceId: selectedWorkspaceId } : {}),
          }),
          headers: { "content-type": "application/json" },
          method: "POST",
        },
      );
      const body: unknown = await response.json().catch((): null => null);
      if (!response.ok || isApiFailure(body)) {
        setError(isApiFailure(body) ? body.error : t("telegramConnect.completeError"));
      } else if (isTelegramBrowserConnectResult(body)) {
        setResult(body);
      } else {
        setError(t("telegramConnect.invalidResponse"));
      }
    } catch {
      setError(t("telegramConnect.completeError"));
    } finally {
      setSubmitting(false);
    }
  };

  const hasWorkspaceChoice = preview?.mode === "connect_chat" && preview.workspaces.length > 0;
  const canSubmit =
    preview !== null &&
    (preview.mode === "link_identity" || (hasWorkspaceChoice && selectedWorkspaceId.length > 0));

  return (
    <TelegramConnectionScreen
      preview={preview}
      result={result}
      selectedWorkspaceId={selectedWorkspaceId}
      setSelectedWorkspaceId={setSelectedWorkspaceId}
      canSubmit={canSubmit}
      submitting={submitting}
      complete={complete}
      onClose={() => window.close()}
      error={error}
    />
  );
}
