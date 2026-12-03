"use client";
import { Badge, Button, Flex, Popover, Text, TextField } from "@radix-ui/themes";
import { Check, Tags, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useI18n } from "../../i18n/i18n.js";
export function LabelPicker({
  selected,
  options,
  onChange,
  disabled = false,
  compact = false,
  container,
}: Readonly<{
  selected: readonly string[];
  options: readonly string[];
  onChange: (labels: string[]) => void;
  disabled?: boolean;
  compact?: boolean;
  container?: HTMLElement | null | undefined;
}>): ReactNode {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const sameLabel = (left: string, right: string): boolean =>
    left.localeCompare(right, "ru", { sensitivity: "accent" }) === 0;
  const filteredLabels = options.filter((label) =>
    label.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale)),
  );
  const match = options.find((option) => sameLabel(option, query.trim()));
  const canCreate = query.trim().length > 0 && match === undefined;
  function toggleLabel(label: string): void {
    if (disabled) return;
    onChange(
      selected.some((item) => sameLabel(item, label))
        ? selected.filter((item) => !sameLabel(item, label))
        : [...selected, label],
    );
  }
  function createLabel(): void {
    const label = match ?? query.trim();
    if (!disabled && label && !selected.some((item) => sameLabel(item, label)))
      onChange([...selected, label]);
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
            <Tags size={14} />
            {selected.length === 0 ? t("task.labels") : selected.join(", ")}
          </Button>
        ) : (
          <button className="label-autocomplete-trigger" type="button">
            {selected.length === 0 ? (
              <span>{t("task.addLabels")}</span>
            ) : (
              selected.map((label) => <Badge key={label}>{label}</Badge>)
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
          placeholder={t("task.findOrCreateLabel")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (compact && query.trim()) toggleLabel(query.trim());
            else createLabel();
            setQuery("");
          }}
        />
        {!compact && selected.length > 0 && (
          <Flex className="selected-labels" gap="1" wrap="wrap">
            {selected.map((label) => (
              <button
                aria-label={t("task.removeLabel", { label })}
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
              {t("task.noMatchingLabels")}
            </Text>
          )}
        </div>
      </Popover.Content>
    </Popover.Root>
  );
}
