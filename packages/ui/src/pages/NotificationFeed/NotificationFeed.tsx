import { Badge, Box, Flex, Heading, Text } from "@radix-ui/themes";
import { Bell } from "lucide-react";
import type { ReactNode } from "react";
export function NotificationFeed({
  title,
  subtitle,
  loading,
  emptyTitle,
  emptyText,
  count,
  error,
  children,
}: Readonly<{
  title: string;
  subtitle: string;
  loading: string;
  emptyTitle: string;
  emptyText: string;
  count: number | null;
  error: string | null;
  children: ReactNode;
}>): ReactNode {
  return (
    <Box className="notifications-page">
      <Flex align="center" justify="between">
        <Box>
          <Heading as="h1" size="7">
            {title}
          </Heading>
          <Text color="gray" size="3">
            {subtitle}
          </Text>
        </Box>
        {count !== null && <Badge color="gray">{count}</Badge>}
      </Flex>
      {count === null && error === null && <Text color="gray">{loading}</Text>}
      {error !== null && <Text color="red">{error}</Text>}
      {count !== null && count === 0 && (
        <Flex className="notifications-empty" align="center" direction="column" gap="3">
          <Bell size={28} />
          <Heading as="h2" size="4">
            {emptyTitle}
          </Heading>
          <Text color="gray">{emptyText}</Text>
        </Flex>
      )}
      <Flex className="notification-list" direction="column">
        {children}
      </Flex>
    </Box>
  );
}
