import { Flex, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function FormField({
  children,
  label,
  htmlFor,
}: Readonly<{ children: ReactNode; label: string; htmlFor?: string }>): ReactNode {
  return (
    <Flex asChild direction="column" gap="1">
      <label htmlFor={htmlFor}>
        <Text size="2" weight="medium">
          {label}
        </Text>
        {children}
      </label>
    </Flex>
  );
}
