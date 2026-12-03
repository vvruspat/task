"use client";

import { TextArea } from "@radix-ui/themes";
import type { FocusEvent, KeyboardEvent, ReactNode } from "react";
import { useRef } from "react";
import { useLocale } from "../../i18n/i18n.js";
import { en, type MessageKey, ru } from "../../i18n/messages.js";
export type MarkdownEditorProps = Readonly<{
  ariaLabel: string;
  autoFocus?: boolean;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  value: string;
  onBlur?: (event: FocusEvent<HTMLTextAreaElement>) => void;
  onChange: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
}>;

type MarkdownAction = Readonly<{
  symbol: string;
  label: MessageKey;
  placeholder: MessageKey;
  prefix: string;
  suffix: string;
}>;

const markdownActions: readonly MarkdownAction[] = [
  {
    symbol: "H",
    label: "markdown.heading",
    placeholder: "markdown.heading",
    prefix: "## ",
    suffix: "",
  },
  { symbol: "B", label: "markdown.bold", placeholder: "markdown.text", prefix: "**", suffix: "**" },
  { symbol: "I", label: "markdown.italic", placeholder: "markdown.text", prefix: "_", suffix: "_" },
  { symbol: "•", label: "markdown.list", placeholder: "markdown.item", prefix: "- ", suffix: "" },
  {
    symbol: "☑",
    label: "markdown.checklist",
    placeholder: "markdown.task",
    prefix: "- [ ] ",
    suffix: "",
  },
  {
    symbol: "<>",
    label: "markdown.code",
    placeholder: "markdown.inlineCode",
    prefix: "`",
    suffix: "`",
  },
  {
    symbol: "↗",
    label: "markdown.link",
    placeholder: "markdown.linkTitle",
    prefix: "[",
    suffix: "](https://)",
  },
] as const;

export function MarkdownEditor({
  ariaLabel,
  autoFocus = false,
  className,
  disabled = false,
  onBlur,
  onChange,
  onKeyDown,
  placeholder,
  value,
}: MarkdownEditorProps): ReactNode {
  const messages = useLocale("ru") === "ru" ? ru : en;
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const classes = className === undefined ? "rt-MarkdownEditor" : `rt-MarkdownEditor ${className}`;

  const applyAction = (action: MarkdownAction): void => {
    const input = inputRef.current;
    if (input === null) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const selection = value.slice(start, end) || messages[action.placeholder];
    const insertion = `${action.prefix}${selection}${action.suffix}`;
    onChange(`${value.slice(0, start)}${insertion}${value.slice(end)}`);
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(
        start + action.prefix.length,
        start + action.prefix.length + selection.length,
      );
    });
  };

  return (
    <div className={classes}>
      <div
        aria-label={messages["markdown.toolbar"]}
        className="rt-MarkdownEditorToolbar"
        role="toolbar"
      >
        {markdownActions.map((action) => (
          <button
            aria-label={messages[action.label]}
            disabled={disabled}
            key={action.label}
            title={messages[action.label]}
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => applyAction(action)}
          >
            {action.symbol}
          </button>
        ))}
      </div>
      <TextArea
        aria-label={ariaLabel}
        autoFocus={autoFocus}
        disabled={disabled}
        placeholder={placeholder}
        ref={inputRef}
        resize="vertical"
        value={value}
        onBlur={onBlur}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
