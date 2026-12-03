import { Box, Card, Flex, Heading, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function CenteredForm({
  children,
  title,
  description,
  maxWidth = "420px",
  minHeight = "100vh",
}: Readonly<{
  children: ReactNode;
  title: string;
  description: string;
  maxWidth?: string;
  minHeight?: string;
}>): ReactNode {
  return (
    <Flex align="center" justify="center" minHeight={minHeight} p="4">
      <Box width="100%" maxWidth={maxWidth}>
        <Card size="4">
          <Flex direction="column" gap="5">
            <Box>
              <Heading size="7">{title}</Heading>
              <Text as="p" color="gray" mt="2" size="2">
                {description}
              </Text>
            </Box>
            {children}
          </Flex>
        </Card>
      </Box>
    </Flex>
  );
}
