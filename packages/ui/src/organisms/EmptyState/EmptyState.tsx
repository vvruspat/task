import { Button, Card, Flex, Heading, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: Readonly<{
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}>): ReactNode {
  return (
    <Card>
      <Flex direction="column" align="center" gap="3" py="8">
        {icon}
        <Heading size="4">{title}</Heading>
        <Text color="gray" align="center" size="2">
          {description}
        </Text>
        <Button onClick={onAction}>{actionLabel}</Button>
      </Flex>
    </Card>
  );
}
