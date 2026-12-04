"use client";

import { Button, Flex, Select, Text } from "@radix-ui/themes";
import type { TelegramBrowserConnectPreview, TelegramBrowserConnectResult } from "@task/api-client";
import { CheckCircle2, MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { ConnectionCard } from "../../templates/ConnectionCard/ConnectionCard.js";

export function TelegramConnectionScreen({
  preview,
  result,
  selectedWorkspaceId,
  setSelectedWorkspaceId,
  canSubmit,
  submitting,
  complete,
  onClose,
  error,
}: Readonly<{
  preview: TelegramBrowserConnectPreview | null;
  result: TelegramBrowserConnectResult | null;
  selectedWorkspaceId: string;
  setSelectedWorkspaceId: (value: string) => void;
  canSubmit: boolean;
  submitting: boolean;
  complete: () => void;
  onClose: () => void;
  error: string | null;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <ConnectionCard
      icon={result === null ? <MessageCircle size={28} /> : <CheckCircle2 size={28} />}
      title={result === null ? t("telegramConnect.title") : t("telegramConnect.doneTitle")}
    >
      {result !== null ? (
        <>
          <Text>
            {t(`telegramConnect.done.${result.status}`, { workspace: result.workspace.name })}
          </Text>
          <Button onClick={onClose}>{t("common.close")}</Button>
        </>
      ) : (
        <>
          {preview === null && error === null && <Text color="gray">{t("common.loading")}</Text>}
          {preview !== null && (
            <>
              <Text>
                {t("telegramConnect.chat", {
                  chat: preview.chatTitle ?? t("telegramConnect.unnamedChat"),
                })}
              </Text>
              {preview.mode === "link_identity" && preview.workspace !== null && (
                <Text>
                  {t("telegramConnect.existingWorkspace", {
                    workspace: preview.workspace.name,
                  })}
                </Text>
              )}
              {preview.mode === "connect_chat" && preview.workspaces.length > 0 && (
                <Flex direction="column" gap="2" width="100%">
                  <Text>{t("telegramConnect.selectWorkspace")}</Text>
                  <Select.Root value={selectedWorkspaceId} onValueChange={setSelectedWorkspaceId}>
                    <Select.Trigger placeholder={t("telegramConnect.workspacePlaceholder")} />
                    <Select.Content>
                      {preview.workspaces.map((workspace) => (
                        <Select.Item key={workspace.id} value={workspace.id}>
                          {workspace.name}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Root>
                </Flex>
              )}
              {preview.mode === "connect_chat" && preview.workspaces.length === 0 && (
                <Text color="gray">{t("telegramConnect.noWorkspaces")}</Text>
              )}
              <Button disabled={!canSubmit || submitting} onClick={() => void complete()}>
                {submitting ? t("telegramConnect.connecting") : t("telegramConnect.confirm")}
              </Button>
            </>
          )}
          {error !== null && <Text color="red">{error}</Text>}
        </>
      )}
    </ConnectionCard>
  );
}
