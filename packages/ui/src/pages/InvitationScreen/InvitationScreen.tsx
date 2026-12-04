"use client";

import { Badge, Button, Text } from "@radix-ui/themes";
import type { InvitationPreview } from "@task/api-client";
import { Mail } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { ConnectionCard } from "../../templates/ConnectionCard/ConnectionCard.js";

export function InvitationScreen({
  preview,
  submitting,
  accept,
  error,
}: Readonly<{
  preview: InvitationPreview | null;
  submitting: boolean;
  accept: () => void;
  error: string | null;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <ConnectionCard
      icon={<Mail size={28} />}
      title={t("invitations.acceptTitle", { workspace: preview?.workspaceName ?? "workspace" })}
    >
      {preview !== null && (
        <>
          <Text>{t("invitations.acceptFor", { email: preview.email })}</Text>
          <Badge>{preview.role}</Badge>
          {preview.status === "pending" ? (
            <Button disabled={submitting} onClick={() => void accept()}>
              {submitting ? t("invitations.accepting") : t("invitations.accept")}
            </Button>
          ) : (
            <Text color="gray">
              {t("invitations.inactive", {
                status: t(`invitations.status.${preview.status}`),
              })}
            </Text>
          )}
        </>
      )}
      {preview === null && error === null && <Text color="gray">{t("common.loading")}</Text>}
      {error !== null && <Text color="red">{error}</Text>}
    </ConnectionCard>
  );
}
