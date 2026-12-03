"use client";

import type { NotificationItem } from "@task/api-client";
import { NotificationFeed, NotificationSummary } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { AtSign, CircleDot, UserCheck } from "lucide-react";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { formatActivityTime } from "../lib/task-activity";
import { useNotificationFeed } from "../lib/use-notifications";
import { useWorkspaceData } from "../lib/use-workspace-data";
import { workspaceIssueHref } from "../lib/workspace-url";

export function NotificationsPage(): ReactNode {
  const { locale, t } = useI18n();
  const workspace = useWorkspaceData().data?.workspace;
  const notificationState = useNotificationFeed();
  const matchesWorkspace = notificationState.workspaceId === (workspace?.id ?? null);
  const error = matchesWorkspace ? notificationState.error : null;
  const feed = matchesWorkspace ? notificationState.feed : null;

  return (
    <NotificationFeed
      title={t("notifications.title")}
      subtitle={t("notifications.subtitle")}
      loading={t("common.loading")}
      emptyTitle={t("notifications.emptyTitle")}
      emptyText={t("notifications.emptyText")}
      count={feed?.items.length ?? null}
      error={error}
    >
      {feed?.items.map((item) => (
        <NotificationRow
          item={item}
          key={item.id}
          locale={locale}
          workspaceSlug={workspace?.slug ?? ""}
        />
      ))}
    </NotificationFeed>
  );
}

function NotificationRow({
  item,
  locale,
  workspaceSlug,
}: Readonly<{
  item: NotificationItem;
  locale: "en" | "ru";
  workspaceSlug: string;
}>): ReactNode {
  const { t } = useI18n();
  const actor = item.actorDisplayName ?? t("notifications.system");
  return (
    <Link
      className={item.read ? "notification-row" : "notification-row unread"}
      href={workspaceIssueHref(workspaceSlug, item.projectKey, item.taskNumber, item.taskTitle)}
    >
      <NotificationSummary
        icon={notificationIcon(item)}
        actor={actor}
        message={notificationMessage(item, t)}
        subject={`${item.projectKey}-${item.taskNumber} · ${item.taskTitle}`}
        time={formatActivityTime(item.createdAt, locale)}
      />
    </Link>
  );
}

function notificationMessage(item: NotificationItem, t: ReturnType<typeof useI18n>["t"]): string {
  if (item.kind === "mention") return t("notifications.mentioned");
  if (item.kind === "task_assigned") return t("notifications.assignedToYou");
  if (item.eventType === "task.status_changed") return t("notifications.statusChanged");
  if (item.eventType === "task.assignee_changed") return t("notifications.assigneeChanged");
  if (item.eventType === "comment.created") return t("notifications.commented");
  if (item.eventType === "attachment.created") return t("notifications.attached");
  return t("notifications.taskChanged");
}

function notificationIcon(item: NotificationItem): ReactElement {
  if (item.kind === "mention") return <AtSign size={15} />;
  if (item.kind === "task_assigned") return <UserCheck size={15} />;
  return <CircleDot size={15} />;
}
