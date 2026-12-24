"use client";

import { Button, Card, CheckboxGroup, Flex, Switch, Text } from "@radix-ui/themes";
import type { ProjectSummary } from "@task/api-client";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { PageHeading } from "../../molecules/PageHeading/PageHeading.js";

export function ChatSettings({
  backLink,
  chatName,
  error,
  checked,
  saveState,
  updateHistoryAccess,
  projects,
  monitorConfigured,
  monitorProjectIds,
  updateMonitorProjects,
  stopMonitoring,
}: Readonly<{
  backLink: (children: ReactNode) => ReactNode;
  chatName: string;
  error: string | null;
  checked: boolean | null;
  saveState: "idle" | "saving" | "saved";
  updateHistoryAccess: (checked: boolean) => void;
  projects: readonly Pick<ProjectSummary, "id" | "title">[];
  monitorProjectIds: string[];
  monitorConfigured: boolean;
  updateMonitorProjects: (ids: string[]) => void;
  stopMonitoring: () => void;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <>
      <Flex direction="column" gap="2" align="start">
        {backLink(
          <Flex align="center" gap="1">
            <ArrowLeft size={14} />
            <Text size="2">{t("integrations.backToIntegrations")}</Text>
          </Flex>,
        )}
        <PageHeading
          title={chatName}
          description={t("integrations.telegramChatSettingsSubtitle")}
        />
      </Flex>
      {error !== null && <Text color="red">{error}</Text>}
      {checked !== null && (
        <Card className="panel">
          <Flex align="center" gap="4" justify="between">
            <Flex direction="column" gap="1">
              <Text weight="bold">{t("integrations.telegramHistoryAccess")}</Text>
              <Text color="gray" size="2">
                {t("integrations.telegramHistoryAccessDescription")}
              </Text>
              {saveState !== "idle" && (
                <Text color="gray" size="1">
                  {saveState === "saving" ? t("common.saving") : t("common.saved")}
                </Text>
              )}
            </Flex>
            <Switch
              aria-label={t("integrations.telegramHistoryAccess")}
              checked={checked}
              disabled={saveState === "saving"}
              onCheckedChange={(checked) => void updateHistoryAccess(checked)}
            />
          </Flex>
        </Card>
      )}
      {checked === true && (
        <Card className="panel">
          <Flex direction="column" gap="3">
            <Text weight="bold" id="monitor-projects">
              {t("integrations.monitorTitle")}
            </Text>
            <Text color="gray" size="2">
              {t("integrations.monitorDescription")}
            </Text>
            {!monitorConfigured && <Text size="2">{t("integrations.monitorUnavailable")}</Text>}
            {(monitorConfigured || monitorProjectIds.length > 0) && (
              <Flex>
                <Button
                  size="1"
                  variant="soft"
                  type="button"
                  disabled={saveState === "saving"}
                  onClick={stopMonitoring}
                >
                  {t("integrations.monitorStop")}
                </Button>
              </Flex>
            )}
            {projects.length === 0 ? (
              <Text size="2">{t("integrations.monitorEmpty")}</Text>
            ) : (
              <CheckboxGroup.Root
                aria-labelledby="monitor-projects"
                value={monitorProjectIds}
                disabled={saveState === "saving"}
                onValueChange={updateMonitorProjects}
              >
                {projects.map((project) => (
                  <CheckboxGroup.Item
                    key={project.id}
                    value={project.id}
                    disabled={
                      saveState === "saving" ||
                      !monitorConfigured ||
                      (monitorProjectIds.length >= 8 && !monitorProjectIds.includes(project.id))
                    }
                  >
                    {project.title}
                  </CheckboxGroup.Item>
                ))}
              </CheckboxGroup.Root>
            )}
          </Flex>
        </Card>
      )}
    </>
  );
}
