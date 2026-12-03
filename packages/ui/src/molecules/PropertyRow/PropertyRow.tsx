import { Box, Flex, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function PropertyRow({
  children,
  icon,
  label,
}: Readonly<{ children: ReactNode; icon: ReactNode; label: string }>): ReactNode {
  return (
    <Flex className="issue-property" gap="3" align="center">
      {icon}
      <Text size="2" color="gray">
        {label}
      </Text>
      <Box className="issue-property-value">{children}</Box>
    </Flex>
  );
}
