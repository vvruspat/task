"use client";
import {
  type AssistantRuntime,
  AssistantRuntimeProvider,
  ComposerPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  useMessage,
} from "@assistant-ui/react";
import { Button } from "@radix-ui/themes";
import {
  Bot,
  Check,
  ChevronDown,
  CircleCheck,
  CircleX,
  Copy,
  LoaderCircle,
  Send,
  Sparkles,
} from "lucide-react";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { MarkdownContent } from "../../molecules/MarkdownContent/MarkdownContent.js";

type AgentActivity = Readonly<{
  id: string;
  state: "running" | "complete" | "error";
  label: string;
}>;
type AgentProgressContextValue = {
  activities: AgentActivity[];
  startedAt: number | null;
  completedAt: number | null;
};

const AgentProgressContext = createContext<AgentProgressContextValue>({
  activities: [],
  startedAt: null,
  completedAt: null,
});

export function ChatThread({
  runtime,
  activities,
  startedAt,
  completedAt,
}: Readonly<AgentProgressContextValue & { runtime: AssistantRuntime }>): ReactNode {
  const { t } = useI18n();
  return (
    <AgentProgressContext.Provider value={{ activities, startedAt, completedAt }}>
      <AssistantRuntimeProvider runtime={runtime}>
        <ThreadPrimitive.Root className="agent-thread">
          <ThreadPrimitive.Viewport className="agent-thread-viewport">
            <ThreadPrimitive.Empty>
              <div className="agent-empty">
                <span>
                  <Sparkles size={22} />
                </span>
                <h2>{t("agent.helpTitle")}</h2>
                <p>{t("agent.helpText")}</p>
              </div>
            </ThreadPrimitive.Empty>
            <ThreadPrimitive.Messages components={{ UserMessage, AssistantMessage }} />
            <div className="agent-composer-wrap">
              <ComposerPrimitive.Root className="agent-composer">
                <ComposerPrimitive.Input
                  className="agent-composer-input"
                  placeholder={t("agent.placeholder")}
                />
                <ComposerPrimitive.Send asChild>
                  <Button aria-label={t("agent.send")} size="2">
                    <Send size={16} />
                  </Button>
                </ComposerPrimitive.Send>
              </ComposerPrimitive.Root>
              <small>{t("agent.shortcut")}</small>
            </div>
          </ThreadPrimitive.Viewport>
        </ThreadPrimitive.Root>
      </AssistantRuntimeProvider>
    </AgentProgressContext.Provider>
  );
}
function UserMessage(): ReactNode {
  return (
    <MessagePrimitive.Root className="agent-message agent-message-user">
      <div className="agent-message-content">
        <MessagePrimitive.Parts />
        <MessageCopyAction />
      </div>
    </MessagePrimitive.Root>
  );
}

function AssistantMessage(): ReactNode {
  const { t } = useI18n();
  const progress = useContext(AgentProgressContext);
  const isLast = useMessage((message) => message.isLast);
  return (
    <MessagePrimitive.Root className="agent-message agent-message-assistant">
      <span className="agent-message-icon">
        <Bot size={15} />
      </span>
      <div className="agent-message-content">
        {isLast && progress.activities.length > 0 && <AgentActivityPanel {...progress} />}
        <MessagePrimitive.Parts components={{ Text: AgentMarkdownText }} />
        <MessagePrimitive.Error>
          <p className="agent-message-error">{t("agent.responseError")}</p>
        </MessagePrimitive.Error>
        <MessageCopyAction />
      </div>
    </MessagePrimitive.Root>
  );
}

function AgentMarkdownText({ text }: Readonly<{ text: string }>): ReactNode {
  return <MarkdownContent className="agent-artifact-markdown" value={text} />;
}

function AgentActivityPanel({
  activities,
  startedAt,
  completedAt,
}: Readonly<AgentProgressContextValue>): ReactNode {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const running = activities.some((activity) => activity.state === "running");

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  const current = [...activities].reverse().find((activity) => activity.state === "running");
  const elapsedSeconds =
    startedAt === null ? 0 : Math.max(0, Math.round(((completedAt ?? now) - startedAt) / 1000));
  const summary =
    current?.label ??
    (activities.some((activity) => activity.state === "error")
      ? t("agent.error")
      : t("agent.done"));

  return (
    <section className="agent-activity" aria-live="polite">
      <button
        type="button"
        className="agent-activity-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
      >
        {running ? (
          <LoaderCircle className="agent-activity-spin" size={15} />
        ) : (
          <CircleCheck size={15} />
        )}
        <span>{summary}</span>
        <small>{t("agent.elapsedSeconds", { count: elapsedSeconds })}</small>
        <ChevronDown className={expanded ? "is-expanded" : ""} size={15} />
      </button>
      {expanded && (
        <div className="agent-activity-list">
          {activities.map((activity) => (
            <div key={activity.id} data-state={activity.state}>
              {activity.state === "running" && (
                <LoaderCircle className="agent-activity-spin" size={14} />
              )}
              {activity.state === "complete" && <CircleCheck size={14} />}
              {activity.state === "error" && <CircleX size={14} />}
              <span>{activity.label}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function MessageCopyAction(): ReactNode {
  const { t } = useI18n();
  const text = useMessage((message) =>
    message.content
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join("\n"),
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const copyMessage = async (): Promise<void> => {
    if (text.length === 0) return;
    await copyTextToClipboard(text, t("agent.copyError"));
    setCopied(true);
  };

  return (
    <div className="agent-message-actions">
      <button
        type="button"
        className="agent-message-copy"
        data-copied={copied ? "true" : undefined}
        disabled={text.length === 0}
        aria-label={copied ? t("agent.messageCopied") : t("agent.copyMessage")}
        title={copied ? t("agent.copied") : t("agent.copyMessage")}
        onClick={() => void copyMessage()}
      >
        <span className="agent-copy-idle">
          <Copy size={14} />
        </span>
        <span className="agent-copy-done" aria-live="polite">
          <Check size={14} />
          <span className="agent-visually-hidden">{t("agent.copied")}</span>
        </span>
      </button>
    </div>
  );
}

async function copyTextToClipboard(text: string, fallback: string): Promise<void> {
  if (window.navigator.clipboard !== undefined) {
    try {
      await window.navigator.clipboard.writeText(text);
      return;
    } catch {}
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error(fallback);
}
