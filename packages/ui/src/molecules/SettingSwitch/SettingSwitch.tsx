import { Switch, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function SettingSwitch({
  label,
  checked,
  onChange,
}: Readonly<{
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}>): ReactNode {
  return (
    <div className="setting-row">
      <Text size="2">{label}</Text>
      <Switch aria-label={label} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
