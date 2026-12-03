"use client";
import { Button, DropdownMenu, IconButton, Spinner, TextField } from "@radix-ui/themes";
import type { AgentChatSummary } from "@task/api-client";
import { Bot, MessageSquare, MoreHorizontal, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";

export function ChatWorkspace({
  chats,
  query,
  setQuery,
  editingChatId,
  setEditingChatId,
  selectedChatId,
  selectChat,
  startNewChat,
  deleteChat,
  renameChat,
  title,
  onClose,
  error,
  loading,
  conversation,
}: Readonly<{
  chats: readonly Pick<AgentChatSummary, "id" | "title">[];
  query: string;
  setQuery: (query: string) => void;
  editingChatId: string | null;
  setEditingChatId: (id: string | null) => void;
  selectedChatId: string | null;
  selectChat: (id: string) => void;
  startNewChat: () => void;
  deleteChat: (id: string) => void;
  renameChat: (id: string, title: string) => void;
  title: string | null;
  onClose: (() => void) | undefined;
  error: string | null;
  loading: boolean;
  conversation: ReactNode;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <div className="agent-chat-system">
      <aside className="agent-chat-list">
        <div className="agent-chat-list-header">
          <div className="agent-chat-brand">
            <Bot size={18} />
            <strong>{t("common.agent")}</strong>
          </div>
          <IconButton
            type="button"
            variant="ghost"
            color="gray"
            aria-label={t("agent.newChat")}
            onClick={startNewChat}
          >
            <Plus size={18} />
          </IconButton>
        </div>
        <Button className="agent-new-chat" variant="soft" color="gray" onClick={startNewChat}>
          <Pencil size={15} /> {t("agent.newChat")}
        </Button>
        <TextField.Root
          className="agent-chat-search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder={t("agent.searchChats")}
        >
          <TextField.Slot>
            <Search size={14} />
          </TextField.Slot>
          {query.length > 0 && (
            <TextField.Slot>
              <IconButton
                size="1"
                variant="ghost"
                color="gray"
                aria-label={t("agent.clearSearch")}
                onClick={() => setQuery("")}
              >
                <X size={13} />
              </IconButton>
            </TextField.Slot>
          )}
        </TextField.Root>
        <div className="agent-chat-items">
          {chats.length === 0 && (
            <p className="agent-chat-list-empty">
              {query.length > 0 ? t("agent.noResults") : t("agent.noChats")}
            </p>
          )}
          {chats.map((item) => (
            <div
              key={item.id}
              className={`agent-chat-item${selectedChatId === item.id ? " is-active" : ""}`}
            >
              {editingChatId === item.id ? (
                <input
                  className="agent-chat-rename"
                  defaultValue={item.title}
                  ref={(element) => element?.focus()}
                  onBlur={(event) => {
                    if (event.currentTarget.getAttribute("data-cancelled") !== "true") {
                      void renameChat(item.id, event.currentTarget.value);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") void renameChat(item.id, event.currentTarget.value);
                    if (event.key === "Escape") {
                      event.currentTarget.setAttribute("data-cancelled", "true");
                      setEditingChatId(null);
                    }
                  }}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    selectChat(item.id);
                  }}
                  onDoubleClick={() => setEditingChatId(item.id)}
                  aria-label={t("agent.openChat", { title: item.title })}
                >
                  <MessageSquare size={14} />
                  <span>{item.title}</span>
                </button>
              )}
              <DropdownMenu.Root>
                <DropdownMenu.Trigger>
                  <IconButton
                    type="button"
                    size="1"
                    variant="ghost"
                    color="gray"
                    aria-label={t("agent.chatMenu", { title: item.title })}
                  >
                    <MoreHorizontal size={15} />
                  </IconButton>
                </DropdownMenu.Trigger>
                <DropdownMenu.Content align="end">
                  <DropdownMenu.Item onSelect={() => setEditingChatId(item.id)}>
                    <Pencil size={14} />
                    {t("agent.rename")}
                  </DropdownMenu.Item>
                  <DropdownMenu.Item color="red" onSelect={() => void deleteChat(item.id)}>
                    <Trash2 size={14} />
                    {t("agent.delete")}
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Root>
            </div>
          ))}
        </div>
      </aside>
      <section className="agent-conversation-panel">
        <header className="agent-conversation-header">
          <div>
            <strong>{title ?? t("agent.newChat")}</strong>
            <span>{title === null ? t("agent.startConversation") : t("agent.contextSaved")}</span>
          </div>
          {onClose !== undefined && (
            <IconButton
              type="button"
              variant="ghost"
              color="gray"
              aria-label={t("agent.close")}
              onClick={onClose}
            >
              <X size={18} />
            </IconButton>
          )}
        </header>
        {error !== null && <div className="agent-system-error">{error}</div>}
        {loading ? (
          <div className="agent-chat-loading">
            <Spinner size="3" />
          </div>
        ) : (
          conversation
        )}
      </section>
    </div>
  );
}
