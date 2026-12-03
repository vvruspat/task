"use client";
import { Avatar, Badge, Box, Button, Card, Flex, Heading, Text } from "@radix-ui/themes";
import type {
  TaskActivityEvent,
  TaskComment,
  WorkspaceBootstrap,
  WorkspaceMember,
} from "@task/api-client";
import {
  Bell,
  BellOff,
  Bot,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  CircleDot,
  FileMinus,
  FilePen,
  FilePlus,
  FolderOpen,
  Paperclip,
  Pencil,
} from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { CommentComposer } from "../../organisms/CommentComposer/CommentComposer.js";
import { formatActivityTime, formatTaskActivity } from "../../views/task-activity.js";

export function TaskTimeline({
  historyExpanded,
  setHistoryExpanded,
  data,
  events,
  comments,
  loading,
  submitting,
  subscribed,
  subscriptionLoading,
  toggleSubscription,
  replyingToId,
  setReplyingToId,
  comment,
  setComment,
  mentionedUserIds,
  setMentionedUserIds,
  submitComment,
  error,
}: Readonly<{
  historyExpanded: boolean;
  setHistoryExpanded: (expanded: boolean) => void;
  data: WorkspaceBootstrap | null;
  events: TaskActivityEvent[];
  comments: TaskComment[];
  loading: boolean;
  submitting: boolean;
  subscribed: boolean;
  subscriptionLoading: boolean;
  toggleSubscription: () => void;
  replyingToId: string | null;
  setReplyingToId: (id: string | null) => void;
  comment: string;
  setComment: (value: string) => void;
  mentionedUserIds: string[];
  setMentionedUserIds: (ids: string[]) => void;
  submitComment: () => Promise<void>;
  error: string | null;
}>): ReactNode {
  const { t } = useI18n();

  const memberById = (userId: string) =>
    data?.workspace.members.find((member) => member.userId === userId);
  const history = events.filter((event) => event.eventType !== "comment.created");
  const visibleHistory = historyExpanded ? history : history.slice(0, 3);
  const rootComments = comments.filter((item) => item.parentCommentId === null);

  return (
    <Card className="task-activity">
      <Flex className="task-activity-heading" align="center" justify="between">
        <Heading as="h2" size="4">
          {t("activity.history")}
        </Heading>
        <Button
          color="gray"
          disabled={subscriptionLoading}
          size="1"
          variant={subscribed ? "soft" : "outline"}
          onClick={toggleSubscription}
        >
          {subscribed ? <BellOff size={14} /> : <Bell size={14} />}
          {subscribed ? t("activity.unsubscribe") : t("activity.subscribe")}
        </Button>
      </Flex>
      {loading && history.length === 0 && (
        <Text size="2" color="gray">
          {t("activity.loading")}
        </Text>
      )}
      {!loading && history.length === 0 && (
        <Text size="2" color="gray">
          {t("activity.empty")}
        </Text>
      )}
      <Flex className="task-activity-timeline" direction="column" gap="3">
        {visibleHistory.map((event) => (
          <ActivityRow
            data={data}
            event={event}
            key={event.id}
            member={event.actorUserId === null ? undefined : memberById(event.actorUserId)}
          />
        ))}
      </Flex>
      {history.length > 3 && (
        <Button
          className="task-activity-toggle"
          color="gray"
          size="1"
          variant="ghost"
          onClick={() => setHistoryExpanded(!historyExpanded)}
        >
          {historyExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {historyExpanded
            ? t("activity.hideHistory")
            : t("activity.showAll", { count: history.length })}
        </Button>
      )}
      <Box className="task-comments">
        <Heading as="h3" size="3">
          {t("activity.comments")}
        </Heading>
        <Flex direction="column" gap="3">
          {rootComments.map((item) => {
            const replies = comments.filter((reply) => reply.parentCommentId === item.id);
            const isReplying = replyingToId === item.id;
            return (
              <Box className="task-comment-thread" key={item.id}>
                <CommentCard
                  comment={item}
                  member={memberById(item.authorUserId)}
                  mentionedMembers={membersByIds(data, item.mentionedUserIds)}
                  onReply={() => {
                    setComment("");
                    setMentionedUserIds([]);
                    setReplyingToId(item.id);
                  }}
                />
                {replies.map((reply) => (
                  <Box className="task-comment-reply" key={reply.id}>
                    <CommentCard
                      comment={reply}
                      member={memberById(reply.authorUserId)}
                      mentionedMembers={membersByIds(data, reply.mentionedUserIds)}
                      onReply={undefined}
                    />
                  </Box>
                ))}
                {isReplying && (
                  <Box className="task-comment-reply">
                    <CommentComposer
                      autoFocus
                      comment={comment}
                      members={data?.workspace.members ?? []}
                      mentionedUserIds={mentionedUserIds}
                      placeholder={t("activity.replyPlaceholder", {
                        user:
                          memberById(item.authorUserId)?.displayName ?? t("activity.userDative"),
                      })}
                      submitting={submitting}
                      onCancel={() => {
                        setComment("");
                        setMentionedUserIds([]);
                        setReplyingToId(null);
                      }}
                      onChange={(value, mentions) => {
                        setComment(value);
                        setMentionedUserIds(mentions);
                      }}
                      onSubmit={submitComment}
                    />
                  </Box>
                )}
              </Box>
            );
          })}
        </Flex>
        {replyingToId === null && (
          <CommentComposer
            autoFocus={false}
            comment={comment}
            members={data?.workspace.members ?? []}
            mentionedUserIds={mentionedUserIds}
            placeholder={t("activity.commentPlaceholder")}
            submitting={submitting}
            onCancel={undefined}
            onChange={(value, mentions) => {
              setComment(value);
              setMentionedUserIds(mentions);
            }}
            onSubmit={submitComment}
          />
        )}
      </Box>
      {error !== null && (
        <Text size="1" color="red">
          {error}
        </Text>
      )}
    </Card>
  );
}
function ActivityRow({
  data,
  event,
  member,
}: Readonly<{
  data: WorkspaceBootstrap | null;
  event: TaskActivityEvent;
  member: WorkspaceBootstrap["workspace"]["members"][number] | undefined;
}>): ReactNode {
  const { locale, t } = useI18n();
  const actorName =
    member?.displayName ?? (event.actorUserId === null ? t("notifications.system") : t("nav.user"));
  const description = formatTaskActivity(event, {
    locale,
    memberName: (userId) =>
      data?.workspace.members.find((item) => item.userId === userId)?.displayName ?? null,
    statusName: (statusId) => data?.statuses.find((status) => status.id === statusId)?.name ?? null,
    t,
  });
  return (
    <Flex className="task-activity-row" align="center" gap="3">
      <Box className="task-activity-icon">{activityIcon(event.eventType)}</Box>
      <Text size="2">
        <strong>{actorName}</strong> {description}
      </Text>
      <Time value={event.createdAt} />
    </Flex>
  );
}

function CommentCard({
  comment,
  member,
  mentionedMembers,
  onReply,
}: Readonly<{
  comment: TaskComment;
  member: WorkspaceMember | undefined;
  mentionedMembers: WorkspaceMember[];
  onReply: (() => void) | undefined;
}>): ReactNode {
  const { t } = useI18n();
  const isAgent = comment.agentRunId !== null;
  const name = isAgent ? "tAsk Agent" : (member?.displayName ?? t("nav.user"));
  return (
    <Box className="task-comment-card">
      <Flex align="center" gap="2">
        <Avatar
          fallback={isAgent ? <Bot size={14} /> : initials(name)}
          size="2"
          src={isAgent ? undefined : (member?.avatarUrl ?? undefined)}
        />
        <Text size="2" weight="bold">
          {name}
        </Text>
        {isAgent && <Badge variant="soft">{t("common.agent")}</Badge>}
        <Time value={comment.createdAt} />
      </Flex>
      <Text className="task-comment-body" size="3">
        {comment.body}
      </Text>
      {mentionedMembers.length > 0 && (
        <Flex className="task-comment-mentions" gap="1" wrap="wrap">
          {mentionedMembers.map((mentioned) => (
            <Badge key={mentioned.userId} variant="soft">
              @{mentioned.displayName}
            </Badge>
          ))}
        </Flex>
      )}
      {onReply !== undefined && (
        <Button color="gray" size="1" variant="ghost" onClick={onReply}>
          {t("activity.reply")}
        </Button>
      )}
    </Box>
  );
}

function Time({ value }: Readonly<{ value: string }>): ReactNode {
  const { locale } = useI18n();
  return (
    <Text asChild className="task-activity-time" size="2" color="gray">
      <time dateTime={value} title={formatFullDate(value, locale)}>
        {formatActivityTime(value, locale)}
      </time>
    </Text>
  );
}

function activityIcon(eventType: string): ReactNode {
  if (eventType === "attachment.created") return <Paperclip size={14} />;
  if (eventType === "integration.google_drive.folder_assigned") return <FolderOpen size={14} />;
  if (eventType === "integration.google_drive.resource_added") return <FilePlus size={14} />;
  if (eventType === "integration.google_drive.resource_changed") return <FilePen size={14} />;
  if (eventType === "integration.google_drive.resource_removed") return <FileMinus size={14} />;
  if (eventType === "integration.yandex_disk.folder_assigned") return <FolderOpen size={14} />;
  if (eventType === "integration.yandex_disk.resource_added") return <FilePlus size={14} />;
  if (eventType === "integration.yandex_disk.resource_changed") return <FilePen size={14} />;
  if (eventType === "integration.yandex_disk.resource_removed") return <FileMinus size={14} />;
  if (eventType === "task.due_date_updated") return <CalendarClock size={14} />;
  if (eventType === "task.updated") return <Pencil size={14} />;
  return <CircleDot size={14} />;
}

function formatFullDate(value: string, locale: "en" | "ru"): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }).format(date);
}

function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("")
      .toLocaleUpperCase("ru") || "?"
  );
}

function membersByIds(data: WorkspaceBootstrap | null, userIds: string[]): WorkspaceMember[] {
  if (data === null) return [];
  const ids = new Set(userIds);
  return data.workspace.members.filter((member) => ids.has(member.userId));
}
