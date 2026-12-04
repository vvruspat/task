import { Box, Heading, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function PageHeading({
  title,
  description,
  action,
}: Readonly<{ title: string; description: string; action?: ReactNode }>): ReactNode {
  return (
    <Box className="page-heading">
      <Box>
        <Heading as="h1">{title}</Heading>
        <Text as="p">{description}</Text>
      </Box>
      {action}
    </Box>
  );
}
