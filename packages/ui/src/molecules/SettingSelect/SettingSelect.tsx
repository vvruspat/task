"use client";
import { Flex, Select, Text } from "@radix-ui/themes";
import { type ReactNode, useId } from "react";
export function SettingSelect<TValue extends string>({
  label,
  description,
  value,
  options,
  onChange,
}: Readonly<{
  label: string;
  description?: string;
  value: TValue;
  options: ReadonlyArray<{ value: TValue; label: string }>;
  onChange: (value: TValue) => void;
}>): ReactNode {
  const descriptionId = useId();
  return (
    <div className="setting-row">
      <Flex direction="column">
        <Text size="2">{label}</Text>
        {description && (
          <Text id={descriptionId} size="1" color="gray">
            {description}
          </Text>
        )}
      </Flex>
      <Select.Root
        value={value}
        onValueChange={(next) => {
          const option = options.find((item) => item.value === next);
          if (option) onChange(option.value);
        }}
      >
        <Select.Trigger
          aria-label={label}
          aria-describedby={description ? descriptionId : undefined}
        />
        <Select.Content className="view-nested-select-content">
          {options.map((option) => (
            <Select.Item key={option.value} value={option.value}>
              {option.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </div>
  );
}
