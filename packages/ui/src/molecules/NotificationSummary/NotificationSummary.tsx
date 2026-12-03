import { Avatar, Flex, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function NotificationSummary({
  icon,
  actor,
  message,
  subject,
  time,
}: Readonly<{
  icon: NonNullable<ReactNode>;
  actor: string;
  message: string;
  subject: string;
  time: string;
}>): ReactNode {
  return (
    <>
      <Avatar fallback={icon} size="2" />
      <Flex className="notification-copy" direction="column" gap="1">
        <Text size="2">
          <strong>{actor}</strong> {message}
        </Text>
        <Text color="gray" size="2">
          {subject}
        </Text>
      </Flex>
      <Text color="gray" size="1">
        {time}
      </Text>
    </>
  );
}
