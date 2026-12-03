"use client";

import { type ChatModelAdapter, useLocalRuntime } from "@assistant-ui/react";
import type { AgentChatDetail, AgentChatSummary } from "@task/api-client";
import { Box, ChatThread, ChatWorkspace, LayerDialog } from "@task/ui";
import { useI18n } from "@task/ui/i18n";
import { usePathname, useSearchParams } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { notifyWorkspaceDataChanged, useWorkspaceData } from "../lib/use-workspace-data";
import { useWorkspaceOverlayStore } from "../lib/workspace-overlay-store";
import { useWorkspaceSelectionStore } from "../lib/workspace-selection-store";
import { resolveWorkspaceRouteProject } from "../lib/workspace-url";

type AgentStreamEvent =
  | { type: "text-delta"; delta: string }
  | {
      type: "status";
      id: string;
      label: string;
      state: "running" | "complete" | "error";
    }
  | { type: "error"; message: string }
  | {
      type: "done";
      agentRunId: string;
      chatId: string;
      chatTitle: string;
      status: string;
    };

type AgentActivity = Extract<AgentStreamEvent, { type: "status" }>;

export function AgentPage(): ReactNode {
  return (
    <Box className="agent-page">
      <AgentChatSystem />
    </Box>
  );
}

export function AgentDrawer(): ReactNode {
  const { t } = useI18n();
  const open = useWorkspaceOverlayStore((state) => state.agentOpen);
  const setOpen = useWorkspaceOverlayStore((state) => state.setAgentOpen);
  return (
    <LayerDialog
      open={open}
      onOpenChange={setOpen}
      overlayClassName="agent-drawer-overlay"
      className="agent-drawer"
      title={t("agent.chats")}
      titleClassName="agent-visually-hidden"
    >
      <AgentChatSystem onClose={() => setOpen(false)} />
    </LayerDialog>
  );
}

function AgentChatSystem({ onClose }: Readonly<{ onClose?: () => void }>): ReactNode {
  const { t } = useI18n();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const data = useWorkspaceData().data;
  const workspaceId = data?.workspace.id ?? null;
  const storedProjectId = useWorkspaceSelectionStore((state) => state.selectedProjectId);
  const projectId =
    data === null
      ? null
      : (resolveWorkspaceRouteProject(
          pathname,
          searchParams.get("project"),
          storedProjectId,
          data.projects,
          data.views,
        )?.id ?? null);
  const [chats, setChats] = useState<AgentChatSummary[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [chat, setChat] = useState<AgentChatDetail | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);

  const loadChats = useCallback(async (): Promise<void> => {
    if (workspaceId === null) return;
    try {
      const params = new URLSearchParams({ workspaceId });
      if (query.trim().length > 0) params.set("query", query.trim());
      const response = await fetch(`/api/agent/chats?${params.toString()}`);
      if (!response.ok) throw new Error(await readAgentError(response));
      const value: unknown = await response.json();
      if (!isAgentChatSummaryArray(value)) throw new Error(t("agent.invalidList"));
      setChats(value);
      setError(null);
    } catch (loadError: unknown) {
      setError(readErrorMessage(loadError, t("agent.loadError")));
    }
  }, [query, workspaceId, t]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void loadChats(), 200);
    return () => window.clearTimeout(timeout);
  }, [loadChats]);

  useEffect(() => {
    if (workspaceId === null || selectedChatId === null) {
      setChat(null);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    void fetch(
      `/api/agent/chats/${encodeURIComponent(selectedChatId)}?workspaceId=${encodeURIComponent(workspaceId)}`,
    )
      .then(async (response) => {
        if (!response.ok) throw new Error(await readAgentError(response));
        const value: unknown = await response.json();
        if (!isAgentChatDetail(value)) throw new Error(t("agent.invalidChat"));
        if (active) {
          setChat(value);
          setError(null);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(readErrorMessage(loadError, t("agent.openError")));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedChatId, workspaceId, t]);

  const startNewChat = (): void => {
    setSelectedChatId(null);
    setChat(null);
    setError(null);
  };

  const handleTurnDone = useCallback(
    (createdChat: { id: string; title: string }): void => {
      setSelectedChatId(createdChat.id);
      notifyWorkspaceDataChanged();
      void loadChats();
    },
    [loadChats],
  );

  const renameChat = async (chatId: string, title: string): Promise<void> => {
    if (workspaceId === null || title.trim().length === 0) return;
    const response = await fetch(
      `/api/agent/chats/${encodeURIComponent(chatId)}?workspaceId=${encodeURIComponent(workspaceId)}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      },
    );
    if (!response.ok) {
      setError(await readAgentError(response));
      return;
    }
    setEditingChatId(null);
    await loadChats();
    if (selectedChatId === chatId) {
      setChat((current) => (current === null ? null : { ...current, title: title.trim() }));
    }
  };

  const deleteChat = async (chatId: string): Promise<void> => {
    if (workspaceId === null || !window.confirm(t("agent.deleteConfirm"))) {
      return;
    }
    const response = await fetch(
      `/api/agent/chats/${encodeURIComponent(chatId)}?workspaceId=${encodeURIComponent(workspaceId)}`,
      { method: "DELETE" },
    );
    if (!response.ok) {
      setError(await readAgentError(response));
      return;
    }
    if (selectedChatId === chatId) startNewChat();
    await loadChats();
  };

  return (
    <ChatWorkspace
      chats={chats}
      query={query}
      setQuery={setQuery}
      editingChatId={editingChatId}
      setEditingChatId={setEditingChatId}
      selectedChatId={selectedChatId}
      selectChat={(id) => {
        setError(null);
        setSelectedChatId(id);
      }}
      startNewChat={startNewChat}
      deleteChat={deleteChat}
      renameChat={renameChat}
      title={chat?.title ?? null}
      onClose={onClose}
      error={error}
      loading={loading}
      conversation={
        <AgentConversation
          key={chat?.id ?? "new-chat"}
          chat={chat}
          projectId={projectId}
          workspaceId={workspaceId}
          onTurnDone={handleTurnDone}
        />
      }
    />
  );
}

function AgentConversation({
  chat,
  projectId,
  workspaceId,
  onTurnDone,
}: Readonly<{
  chat: AgentChatDetail | null;
  projectId: string | null;
  workspaceId: string | null;
  onTurnDone: (chat: { id: string; title: string }) => void;
}>): ReactNode {
  const { t } = useI18n();
  const [activities, setActivities] = useState<AgentActivity[]>([]);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [completedAt, setCompletedAt] = useState<number | null>(null);
  const adapter = useMemo<ChatModelAdapter>(
    () => ({
      async *run({ messages, abortSignal }) {
        if (workspaceId === null) throw new Error(t("agent.workspaceLoading"));
        const lastMessage = messages.at(-1);
        const message =
          lastMessage?.role === "user"
            ? lastMessage.content
                .filter((part) => part.type === "text")
                .map((part) => part.text)
                .join("\n")
                .trim()
            : "";
        if (message.length === 0) throw new Error(t("agent.emptyMessage"));
        setActivities([]);
        setStartedAt(Date.now());
        setCompletedAt(null);
        let text = "";
        for await (const event of streamAgentResponse(
          { workspaceId, projectId, chatId: chat?.id ?? null, message },
          abortSignal,
        )) {
          if (event.type === "text-delta") {
            text += event.delta;
            yield { content: [{ type: "text", text }] };
          } else if (event.type === "status") {
            setActivities((current) => upsertAgentActivity(current, event));
            yield { content: [{ type: "text", text }] };
          } else if (event.type === "error") {
            setCompletedAt(Date.now());
            throw new Error(event.message);
          } else {
            setCompletedAt(Date.now());
            onTurnDone({ id: event.chatId, title: event.chatTitle });
          }
        }
      },
    }),
    [chat?.id, onTurnDone, projectId, workspaceId, t],
  );
  const initialMessages = useMemo(
    () =>
      chat?.messages.map((message) => ({
        id: message.id,
        role: message.role,
        content: message.content,
        createdAt: new Date(message.createdAt),
      })) ?? [],
    [chat],
  );
  const runtime = useLocalRuntime(adapter, { initialMessages });

  return (
    <ChatThread
      runtime={runtime}
      activities={activities}
      startedAt={startedAt}
      completedAt={completedAt}
    />
  );
}

function upsertAgentActivity(current: AgentActivity[], next: AgentActivity): AgentActivity[] {
  const index = current.findIndex((activity) => activity.id === next.id);
  if (index === -1) return [...current, next];
  return current.map((activity, activityIndex) => (activityIndex === index ? next : activity));
}

async function* streamAgentResponse(
  input: { workspaceId: string; projectId: string | null; chatId: string | null; message: string },
  signal: AbortSignal,
): AsyncGenerator<AgentStreamEvent> {
  const response = await fetch("/api/agent/stream", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });
  if (!response.ok || response.body === null) throw new Error(await readAgentError(response));
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const result = await reader.read();
    if (result.done) break;
    buffer += decoder.decode(result.value, { stream: true });
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";
    for (const frame of frames) {
      const event = parseAgentStreamFrame(frame);
      if (event !== null) yield event;
    }
  }
  buffer += decoder.decode();
  if (buffer.trim().length > 0) {
    const event = parseAgentStreamFrame(buffer);
    if (event !== null) yield event;
  }
}

function parseAgentStreamFrame(frame: string): AgentStreamEvent | null {
  const data = frame
    .split("\n")
    .find((line) => line.startsWith("data: "))
    ?.slice(6);
  if (data === undefined) return null;
  try {
    const value: unknown = JSON.parse(data);
    if (typeof value !== "object" || value === null || !("type" in value)) return null;
    if (value.type === "text-delta" && "delta" in value && typeof value.delta === "string") {
      return { type: "text-delta", delta: value.delta };
    }
    if (
      value.type === "status" &&
      "id" in value &&
      typeof value.id === "string" &&
      "label" in value &&
      typeof value.label === "string" &&
      "state" in value &&
      (value.state === "running" || value.state === "complete" || value.state === "error")
    ) {
      return { type: "status", id: value.id, label: value.label, state: value.state };
    }
    if (value.type === "error" && "message" in value && typeof value.message === "string") {
      return { type: "error", message: value.message };
    }
    if (
      value.type === "done" &&
      "agentRunId" in value &&
      typeof value.agentRunId === "string" &&
      "chatId" in value &&
      typeof value.chatId === "string" &&
      "chatTitle" in value &&
      typeof value.chatTitle === "string" &&
      "status" in value &&
      typeof value.status === "string"
    ) {
      return {
        type: "done",
        agentRunId: value.agentRunId,
        chatId: value.chatId,
        chatTitle: value.chatTitle,
        status: value.status,
      };
    }
  } catch {
    return null;
  }
  return null;
}

function isAgentChatSummaryArray(value: unknown): value is AgentChatSummary[] {
  return Array.isArray(value) && value.every(isAgentChatSummary);
}

function isAgentChatSummary(value: unknown): value is AgentChatSummary {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "workspaceId" in value &&
    typeof value.workspaceId === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "createdAt" in value &&
    typeof value.createdAt === "string" &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string"
  );
}

function isAgentChatDetail(value: unknown): value is AgentChatDetail {
  return (
    isAgentChatSummary(value) &&
    "messages" in value &&
    Array.isArray(value.messages) &&
    value.messages.every(
      (message) =>
        typeof message === "object" &&
        message !== null &&
        "id" in message &&
        typeof message.id === "string" &&
        "role" in message &&
        (message.role === "user" || message.role === "assistant") &&
        "content" in message &&
        typeof message.content === "string" &&
        "createdAt" in message &&
        typeof message.createdAt === "string",
    )
  );
}

async function readAgentError(response: Response): Promise<string> {
  try {
    const value: unknown = await response.json();
    if (
      typeof value === "object" &&
      value !== null &&
      "error" in value &&
      typeof value.error === "string"
    )
      return value.error;
  } catch {
    return `Agent request failed with status ${response.status}.`;
  }
  return `Agent request failed with status ${response.status}.`;
}

function readErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
