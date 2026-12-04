"use client";
import { Popover, TextField } from "@radix-ui/themes";
import { Check, Search } from "lucide-react";
import { type ReactNode, useState } from "react";

type Choice<T> = Readonly<{
  value: T;
  label: string;
  icon?: ReactNode;
  keywords?: string;
  pinned?: boolean;
}>;
type SearchPickerProps<T> = Readonly<{
  choices: readonly Choice<T>[];
  selected: T | undefined;
  onChange: (value: T) => void;
  trigger: ReactNode;
  triggerClassName?: string;
  contentClassName?: string;
  title: string;
  label: string;
  searchLabel: string;
  placeholder: string;
  align?: "start" | "end";
}>;
export function SearchPicker<T extends string | null>({
  choices,
  selected,
  onChange,
  trigger,
  triggerClassName,
  contentClassName,
  title,
  label,
  searchLabel,
  placeholder,
  align = "start",
}: SearchPickerProps<T>): ReactNode {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLocaleLowerCase();
  function changeOpen(next: boolean): void {
    setOpen(next);
    if (!next) setQuery("");
  }
  return (
    <Popover.Root open={open} onOpenChange={changeOpen}>
      <Popover.Trigger>
        <button
          type="button"
          className={triggerClassName}
          aria-label={label}
          title={title}
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
        >
          {trigger}
        </button>
      </Popover.Trigger>
      <Popover.Content
        className={["task-card-picker", contentClassName].filter(Boolean).join(" ")}
        align={align}
        sideOffset={6}
      >
        <TextField.Root
          size="2"
          value={query}
          placeholder={placeholder}
          aria-label={searchLabel}
          onChange={(event) => setQuery(event.target.value)}
        >
          <TextField.Slot>
            <Search size={14} />
          </TextField.Slot>
        </TextField.Root>
        <div className="task-card-picker-list">
          {choices
            .filter(
              (choice) =>
                choice.pinned ||
                (choice.keywords ?? choice.label).toLocaleLowerCase().includes(normalized),
            )
            .map((choice) => (
              <button
                type="button"
                className="task-card-picker-option"
                key={JSON.stringify(choice.value)}
                aria-pressed={choice.value === selected}
                onClick={(event) => {
                  event.stopPropagation();
                  changeOpen(false);
                  onChange(choice.value);
                }}
              >
                {choice.icon}
                <span className="task-card-picker-option-label">{choice.label}</span>
                {choice.value === selected && <Check size={15} aria-hidden="true" />}
              </button>
            ))}
        </div>
      </Popover.Content>
    </Popover.Root>
  );
}
