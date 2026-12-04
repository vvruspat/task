"use client";
import { Badge, Button, Flex, Popover, Text, TextField } from "@radix-ui/themes";
import { Boxes, Check, Tags, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useI18n } from "../../i18n/i18n.js";

type PickerProps = {
  options: readonly string[];
  disabled?: boolean;
  compact?: boolean;
  container?: HTMLElement | null | undefined;
} & (
  | { field?: "label"; selected: readonly string[]; onChange: (labels: string[]) => void }
  | { field: "component"; selected: string | null; onChange: (component: string | null) => void }
);
export function LabelPicker(props: Readonly<PickerProps>): ReactNode {
  const { options, disabled = false, compact = false, container } = props;
  const component = props.field === "component";
  const Icon = component ? Boxes : Tags;
  const selected = component ? (props.selected ? [props.selected] : []) : props.selected;
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const sameLabel = (left: string, right: string): boolean =>
    left.localeCompare(right, locale, { sensitivity: "accent" }) === 0;
  const choices = [
    ...options,
    ...selected.filter((value) => !options.some((option) => sameLabel(option, value))),
  ];
  const filteredLabels = choices.filter((label) =>
    label.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale)),
  );
  const match = choices.find((option) => sameLabel(option, query.trim()));
  const canCreate = query.trim().length > 0 && match === undefined;
  function choose(value: string): void {
    if (props.field === "component") props.onChange(value);
    else props.onChange([...props.selected, value]);
  }
  function toggleLabel(value: string): void {
    if (disabled) return;
    if (!selected.some((item) => sameLabel(item, value))) choose(value);
    else if (props.field === "component") props.onChange(null);
    else props.onChange(props.selected.filter((item) => !sameLabel(item, value)));
  }
  function createLabel(): void {
    const value = match ?? query.trim();
    if (!disabled && value && !selected.some((item) => sameLabel(item, value))) choose(value);
    setQuery("");
  }
  return (
    <Popover.Root
      open={open}
      onOpenChange={(open) => {
        setOpen(open);
        if (!open) setQuery("");
      }}
    >
      <Popover.Trigger>
        {compact ? (
          <Button className="create-label-trigger" color="gray" type="button" variant="soft">
            <Icon size={14} />
            {selected.length === 0
              ? t(component ? "task.component" : "task.labels")
              : selected.join(", ")}
          </Button>
        ) : (
          <button
            className="label-autocomplete-trigger"
            type="button"
            aria-label={selected.length ? selected.join(", ") : undefined}
            title={selected.length ? selected.join(", ") : undefined}
          >
            {selected.length === 0 ? (
              <span>{t(component ? "task.addComponent" : "task.addLabels")}</span>
            ) : (
              <>
                <Badge>
                  <span>{selected[0]}</span>
                </Badge>
                {selected.length > 1 && <Badge color="gray">+{selected.length - 1}</Badge>}
              </>
            )}
          </button>
        )}
      </Popover.Trigger>
      <Popover.Content
        align={compact ? "start" : "end"}
        size={compact ? "1" : undefined}
        className={compact ? "create-label-popover" : "label-autocomplete"}
        container={container ?? undefined}
        sideOffset={6}
      >
        <TextField.Root
          autoFocus
          disabled={disabled}
          aria-label={t(component ? "task.findOrCreateComponent" : "task.findOrCreateLabel")}
          placeholder={t(component ? "task.findOrCreateComponent" : "task.findOrCreateLabel")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (compact && query.trim()) toggleLabel(match ?? query.trim());
            else createLabel();
            setQuery("");
          }}
        />
        {!compact && selected.length > 0 && (
          <Flex className="selected-labels" gap="1" wrap="wrap">
            {selected.map((label) => (
              <button
                aria-label={t(component ? "task.removeComponent" : "task.removeLabel", { label })}
                aria-pressed
                disabled={disabled}
                key={label}
                type="button"
                onClick={() => void toggleLabel(label)}
              >
                <Badge>
                  {label}
                  <X size={11} />
                </Badge>
              </button>
            ))}
          </Flex>
        )}
        <div className={compact ? "create-label-options" : "label-options"}>
          {filteredLabels.map((label) => {
            const isSelected = selected.some((item) => sameLabel(item, label));
            return (
              <button
                aria-pressed={isSelected}
                disabled={disabled}
                key={label}
                type="button"
                onClick={() => void toggleLabel(label)}
              >
                <span>{label}</span>
                {isSelected && <Check size={14} />}
              </button>
            );
          })}
          {canCreate && (
            <button disabled={disabled} type="button" onClick={() => void createLabel()}>
              <span>{t("task.createLabel", { name: query.trim() })}</span>
              <kbd>Enter</kbd>
            </button>
          )}
          {filteredLabels.length === 0 && !canCreate && (
            <Text size="1" color="gray">
              {t(component ? "task.noMatchingComponents" : "task.noMatchingLabels")}
            </Text>
          )}
        </div>
      </Popover.Content>
    </Popover.Root>
  );
}
