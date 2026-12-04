import { Button, Card, Code, Flex, Heading, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function MessagePanel({
  text,
  title,
  hint,
  action,
}: Readonly<{
  text: string;
  title?: string;
  hint?: string;
  action?: { label: string; onClick: () => void };
}>): ReactNode {
  return (
    <Card className={action ? "panel connection-error" : "panel"}>
      <Flex direction="column" gap="2" align="start">
        {title && (
          <Heading as="h2" size="4">
            {title}
          </Heading>
        )}
        <Text color="gray">{text}</Text>
        {hint && <Code>{hint}</Code>}
        {action && (
          <Button size="1" onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </Flex>
    </Card>
  );
}
