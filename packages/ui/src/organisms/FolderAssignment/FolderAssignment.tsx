import { Button, Flex, Text } from "@radix-ui/themes";
import { FolderOpen } from "lucide-react";
import type { ReactNode } from "react";
import { ResourceLink } from "../../molecules/ResourceLink/ResourceLink.js";
export function FolderAssignment({
  compact = false,
  label,
  link,
  children,
  error,
  actionLabel,
  disabled,
  onSelect,
}: Readonly<{
  compact?: boolean;
  label?: string | undefined;
  link?: { href: string; label: string } | undefined;
  children?: ReactNode;
  error: string | null;
  actionLabel: string;
  disabled: boolean;
  onSelect: () => void;
}>): ReactNode {
  const resource = (
    <>
      {label !== undefined && (
        <Text color="gray" size="2">
          {label}
        </Text>
      )}
      {link && <ResourceLink {...link} />}
    </>
  );
  const action = (
    <Button disabled={disabled} size="1" type="button" variant="soft" onClick={onSelect}>
      <FolderOpen size={14} />
      {actionLabel}
    </Button>
  );
  return (
    <Flex
      direction={children || compact ? "column" : "row"}
      gap="2"
      align={children || compact ? "start" : "center"}
    >
      <Flex align="center" gap="2" wrap="wrap">
        {resource}
        {!children && action}
      </Flex>
      {children && (
        <Flex
          direction={compact ? "column" : "row"}
          gap="2"
          align={compact ? "start" : "center"}
          wrap="wrap"
        >
          {children}
          {action}
        </Flex>
      )}
      {error !== null && (
        <Text color="red" size="1">
          {error}
        </Text>
      )}
    </Flex>
  );
}
