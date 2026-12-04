import { Card, Skeleton, Text } from "@radix-ui/themes";
import type { ReactNode } from "react";
export function LoadingPanel({ label }: Readonly<{ label: string }>): ReactNode {
  return (
    <Card aria-busy="true" aria-live="polite" className="panel" role="status">
      <Text color="gray">{label}</Text>
      <Skeleton height="28px" width="45%" />
      <Skeleton height="16px" width="80%" />
      <Skeleton height="180px" width="100%" />
    </Card>
  );
}
