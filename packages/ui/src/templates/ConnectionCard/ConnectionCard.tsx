import { Card, Flex, Heading } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function ConnectionCard({
  children,
  icon,
  title,
}: Readonly<{ children: ReactNode; icon: ReactNode; title: string }>): ReactNode {
  return (
    <Flex minHeight="100vh" align="center" justify="center" p="6">
      <Card size="4" style={{ maxWidth: 520, width: "100%" }}>
        <Flex direction="column" gap="4" align="start">
          {icon}
          <Heading size="6">{title}</Heading>
          {children}
        </Flex>
      </Card>
    </Flex>
  );
}
