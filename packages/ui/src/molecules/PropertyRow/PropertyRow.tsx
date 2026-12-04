import { Box, Grid, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function PropertyRow({
  children,
  icon,
  label,
}: Readonly<{ children: ReactNode; icon: ReactNode; label: string }>): ReactNode {
  return (
    <Grid
      className="issue-property"
      columns="var(--space-4) auto minmax(0, 1fr)"
      gap="3"
      align="center"
    >
      {icon}
      <Text size="2" color="gray">
        {label}
      </Text>
      <Box className="issue-property-value">{children}</Box>
    </Grid>
  );
}
