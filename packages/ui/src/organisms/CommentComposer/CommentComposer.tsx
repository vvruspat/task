"use client";
import { Avatar, Box, Button, Flex, IconButton, Text, TextArea } from "@radix-ui/themes";
import type { WorkspaceMember } from "@task/api-client";
import { ArrowUp, Bot } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { useI18n } from "../../i18n/i18n.js";

export function CommentComposer({
  autoFocus,
  comment,
  members,
  mentionedUserIds,
  placeholder,
  submitting,
  onCancel,
  onChange,
  onSubmit,
}: Readonly<{
  autoFocus: boolean;
  comment: string;
  members: WorkspaceMember[];
  mentionedUserIds: string[];
  placeholder: string;
  submitting: boolean;
  onCancel: (() => void) | undefined;
  onChange: (value: string, mentionedUserIds: string[]) => void;
  onSubmit: () => Promise<void>;
}>): ReactNode {
  const { t } = useI18n();
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const mentionMenuId = useId();
  const [mentionRange, setMentionRange] = useState<MentionRange | null>(null);
  const [activeMentionIndex, setActiveMentionIndex] = useState(0);
  const matchingCandidates =
    mentionRange === null ? [] : filterMentionCandidates(members, mentionRange.query);
  const activeCandidate = matchingCandidates[activeMentionIndex];

  const selectMention = (candidate: MentionCandidate): void => {
    if (mentionRange === null) return;
    const mention = candidate.kind === "agent" ? "@task" : `@${candidate.member.displayName}`;
    const nextComment = `${comment.slice(0, mentionRange.start)}${mention} ${comment.slice(mentionRange.end)}`;
    const nextCaretPosition = mentionRange.start + mention.length + 1;
    const nextMentionedUserIds =
      candidate.kind === "agent"
        ? mentionedUserIds
        : [...new Set([...mentionedUserIds, candidate.member.userId])];
    onChange(nextComment, nextMentionedUserIds);
    setMentionRange(null);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(nextCaretPosition, nextCaretPosition);
    });
  };

  return (
    <Box className="task-comment-composer">
      <Box className="task-comment-composer-input">
        <TextArea
          ref={inputRef}
          aria-label={t("activity.addComment")}
          aria-activedescendant={
            mentionRange !== null && activeCandidate !== undefined
              ? mentionCandidateId(mentionMenuId, activeCandidate)
              : undefined
          }
          aria-autocomplete="list"
          aria-controls={mentionRange === null ? undefined : mentionMenuId}
          aria-expanded={mentionRange !== null}
          autoFocus={autoFocus}
          disabled={submitting}
          placeholder={placeholder}
          resize="vertical"
          rows={3}
          value={comment}
          onChange={(event) => {
            const nextComment = event.target.value;
            const retainedMentions = mentionedUserIds.filter((userId) => {
              const member = members.find((item) => item.userId === userId);
              return member !== undefined && nextComment.includes(`@${member.displayName}`);
            });
            onChange(nextComment, retainedMentions);
            setMentionRange(findMentionRange(nextComment, event.target.selectionStart));
            setActiveMentionIndex(0);
          }}
          onKeyDown={(event) => {
            if (mentionRange !== null && event.key === "ArrowDown") {
              event.preventDefault();
              setActiveMentionIndex((current) =>
                matchingCandidates.length === 0 ? 0 : (current + 1) % matchingCandidates.length,
              );
              return;
            }
            if (mentionRange !== null && event.key === "ArrowUp") {
              event.preventDefault();
              setActiveMentionIndex((current) =>
                matchingCandidates.length === 0
                  ? 0
                  : (current - 1 + matchingCandidates.length) % matchingCandidates.length,
              );
              return;
            }
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              mentionRange !== null &&
              activeCandidate !== undefined
            ) {
              event.preventDefault();
              selectMention(activeCandidate);
              return;
            }
            if (event.key === "Escape" && mentionRange !== null) {
              event.preventDefault();
              setMentionRange(null);
              return;
            }
            handleComposerKeyDown(event, onSubmit);
          }}
        />
        {mentionRange !== null && (
          <Box
            aria-label={t("activity.mentionOptions")}
            className="task-mention-menu"
            id={mentionMenuId}
            role="listbox"
          >
            {matchingCandidates.length === 0 ? (
              <Text size="2" color="gray">
                {t("activity.noMembers")}
              </Text>
            ) : (
              matchingCandidates.map((candidate, index) => (
                <button
                  aria-selected={index === activeMentionIndex}
                  id={mentionCandidateId(mentionMenuId, candidate)}
                  key={candidate.kind === "agent" ? "agent-task" : candidate.member.userId}
                  role="option"
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectMention(candidate)}
                >
                  {candidate.kind === "agent" ? (
                    <Avatar fallback={<Bot size={12} />} size="1" />
                  ) : (
                    <Avatar
                      fallback={initials(candidate.member.displayName)}
                      size="1"
                      src={candidate.member.avatarUrl ?? undefined}
                    />
                  )}
                  <span>
                    {candidate.kind === "agent"
                      ? "tAsk Agent (@task)"
                      : candidate.member.displayName}
                  </span>
                </button>
              ))
            )}
          </Box>
        )}
        <Flex className="task-comment-composer-actions" align="center" gap="2">
          {onCancel !== undefined && (
            <Button color="gray" size="1" variant="ghost" onClick={onCancel}>
              {t("common.cancel")}
            </Button>
          )}
          <IconButton
            aria-label={t("activity.sendComment")}
            disabled={submitting || comment.trim().length === 0}
            radius="full"
            type="button"
            onClick={() => void onSubmit()}
          >
            <ArrowUp size={16} />
          </IconButton>
        </Flex>
      </Box>
      <Text className="task-comment-hint" size="1" color="gray">
        {t("activity.shortcut")}
      </Text>
    </Box>
  );
}

type MentionRange = { end: number; query: string; start: number };

type MentionCandidate = { kind: "agent" } | { kind: "member"; member: WorkspaceMember };

function filterMentionCandidates(members: WorkspaceMember[], query: string): MentionCandidate[] {
  const normalizedQuery = query.trim().toLocaleLowerCase("ru");
  const memberCandidates = members
    .filter(
      (member) =>
        normalizedQuery.length === 0 ||
        member.displayName.toLocaleLowerCase("ru").includes(normalizedQuery),
    )
    .map((member): MentionCandidate => ({ kind: "member", member }));
  const agentMatches =
    normalizedQuery.length === 0 ||
    "task".includes(normalizedQuery) ||
    "task agent".includes(normalizedQuery) ||
    "агент".includes(normalizedQuery);
  const agentCandidates: MentionCandidate[] = agentMatches ? [{ kind: "agent" }] : [];
  return [...agentCandidates, ...memberCandidates].slice(0, 8);
}

function mentionCandidateId(menuId: string, candidate: MentionCandidate): string {
  const candidateId = candidate.kind === "agent" ? "agent-task" : candidate.member.userId;
  return `${menuId}-${candidateId}`;
}

function findMentionRange(value: string, caret: number | null): MentionRange | null {
  if (caret === null) return null;
  const beforeCaret = value.slice(0, caret);
  const start = beforeCaret.lastIndexOf("@");
  if (start < 0) return null;
  const preceding = start === 0 ? " " : beforeCaret[start - 1];
  const query = beforeCaret.slice(start + 1);
  if (
    preceding === undefined ||
    !/\s/.test(preceding) ||
    query.length > 50 ||
    /[\n@,;:!?()[\]{}]/.test(query)
  ) {
    return null;
  }
  return { end: caret, query, start };
}

function handleComposerKeyDown(
  event: KeyboardEvent<HTMLTextAreaElement>,
  submit: () => Promise<void>,
): void {
  if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
  event.preventDefault();
  void submit();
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
