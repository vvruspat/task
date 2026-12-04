"use client";

import type { TaskActivityEvent, TaskComment, TaskSummary } from "@task/api-client";
import { TaskTimeline } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { isTaskSubscription } from "../lib/notifications";
import { isTaskActivityEvent, isTaskComment } from "../lib/task-activity";
import { workspaceRealtimeEvent } from "../lib/use-workspace-data";
import type { WorkspaceBootstrap } from "../lib/workspace-contracts";
import type { WorkspaceRealtimeChange } from "../lib/workspace-realtime";

export function TaskActivity({
  data,
  task,
}: Readonly<{ data: WorkspaceBootstrap | null; task: TaskSummary }>): ReactNode {
  const { t } = useI18n();
  const [events, setEvents] = useState<TaskActivityEvent[]>([]);
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [comment, setComment] = useState("");
  const [mentionedUserIds, setMentionedUserIds] = useState<string[]>([]);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [subscribed, setSubscribed] = useState(false);
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const activityUrl = taskActivityUrl(task, "activity");
  const commentsUrl = taskActivityUrl(task, "comments");
  const subscriptionUrl = taskSubscriptionUrl(task);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void loadTaskActivity(activityUrl, commentsUrl, t("activity.requestError"), controller.signal)
      .then((result) => {
        setEvents(result.events);
        setComments(result.comments);
        setHistoryExpanded(false);
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : t("activity.loadError"));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [activityUrl, commentsUrl, t]);

  useEffect(() => {
    const controller = new AbortController();
    setSubscriptionLoading(true);
    void fetch(subscriptionUrl, { signal: controller.signal })
      .then(async (response): Promise<unknown> => response.json())
      .then((value) => {
        if (isTaskSubscription(value)) setSubscribed(value.subscribed);
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          loadError instanceof Error ? loadError.message : t("activity.subscriptionLoadError"),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setSubscriptionLoading(false);
      });
    return () => controller.abort();
  }, [subscriptionUrl, t]);

  useEffect(() => {
    const handleRealtimeChange = (event: Event): void => {
      if (!(event instanceof CustomEvent) || !isWorkspaceRealtimeChange(event.detail)) return;
      if (event.detail.taskId !== task.id) return;
      void loadTaskActivity(activityUrl, commentsUrl, t("activity.requestError"))
        .then((result) => {
          setEvents(result.events);
          setComments(result.comments);
        })
        .catch((loadError: unknown) => {
          setError(loadError instanceof Error ? loadError.message : t("activity.refreshError"));
        });
    };
    window.addEventListener(workspaceRealtimeEvent, handleRealtimeChange);
    return () => window.removeEventListener(workspaceRealtimeEvent, handleRealtimeChange);
  }, [activityUrl, commentsUrl, task.id, t]);

  const submitComment = async (): Promise<void> => {
    const nextComment = comment.trim();
    if (nextComment.length === 0 || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(commentsUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          body: nextComment,
          mentionedUserIds,
          parentCommentId: replyingToId,
        }),
      });
      const value: unknown = await response.json();
      if (!response.ok || !isTaskComment(value))
        throw new Error(readResponseError(value, t("activity.requestError")));
      setComment("");
      setMentionedUserIds([]);
      setReplyingToId(null);
      const refreshed = await loadTaskActivity(
        activityUrl,
        commentsUrl,
        t("activity.requestError"),
      );
      setComments(refreshed.comments);
      setEvents(refreshed.events);
    } catch (submitError: unknown) {
      setError(submitError instanceof Error ? submitError.message : t("activity.commentError"));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSubscription = () => {
    setSubscriptionLoading(true);
    void fetch(subscriptionUrl, { method: subscribed ? "DELETE" : "PUT" })
      .then(async (response): Promise<unknown> => response.json())
      .then((value) => {
        if (isTaskSubscription(value)) setSubscribed(value.subscribed);
      })
      .catch(() => setError(t("activity.subscriptionError")))
      .finally(() => setSubscriptionLoading(false));
  };
  return (
    <TaskTimeline
      historyExpanded={historyExpanded}
      setHistoryExpanded={setHistoryExpanded}
      data={data}
      events={events}
      comments={comments}
      loading={loading}
      submitting={submitting}
      subscribed={subscribed}
      subscriptionLoading={subscriptionLoading}
      toggleSubscription={toggleSubscription}
      replyingToId={replyingToId}
      setReplyingToId={setReplyingToId}
      comment={comment}
      setComment={setComment}
      mentionedUserIds={mentionedUserIds}
      setMentionedUserIds={setMentionedUserIds}
      submitComment={submitComment}
      error={error}
    />
  );
}

function isWorkspaceRealtimeChange(value: unknown): value is WorkspaceRealtimeChange {
  return (
    typeof value === "object" &&
    value !== null &&
    "kind" in value &&
    value.kind === "changed" &&
    "taskId" in value &&
    (value.taskId === null || typeof value.taskId === "string")
  );
}

async function loadTaskActivity(
  activityUrl: string,
  commentsUrl: string,
  fallback: string,
  signal?: AbortSignal,
): Promise<{ comments: TaskComment[]; events: TaskActivityEvent[] }> {
  const requestInit: RequestInit = signal === undefined ? {} : { signal };
  const [activityResponse, commentsResponse] = await Promise.all([
    fetch(activityUrl, requestInit),
    fetch(commentsUrl, requestInit),
  ]);
  const activity: unknown = await activityResponse.json();
  const comments: unknown = await commentsResponse.json();
  if (!activityResponse.ok || !isArrayOf(activity, isTaskActivityEvent)) {
    throw new Error(readResponseError(activity, fallback));
  }
  if (!commentsResponse.ok || !isArrayOf(comments, isTaskComment)) {
    throw new Error(readResponseError(comments, fallback));
  }
  return { comments, events: activity };
}

function taskActivityUrl(task: TaskSummary, resource: "activity" | "comments"): string {
  const query = new URLSearchParams({
    projectId: task.projectId,
    taskUpdatedAt: task.updatedAt,
    workspaceId: task.workspaceId,
  });
  return `/api/workspace/tasks/${encodeURIComponent(task.id)}/${resource}?${query.toString()}`;
}

function taskSubscriptionUrl(task: TaskSummary): string {
  const query = new URLSearchParams({ projectId: task.projectId, workspaceId: task.workspaceId });
  return `/api/workspace/tasks/${encodeURIComponent(task.id)}/subscription?${query.toString()}`;
}

function isArrayOf<T>(value: unknown, guard: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every(guard);
}

function readResponseError(value: unknown, fallback: string): string {
  return typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
    ? value.error
    : fallback;
}
