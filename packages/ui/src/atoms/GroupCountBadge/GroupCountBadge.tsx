import { Badge } from "@radix-ui/themes";
import type { CSSProperties, ReactNode } from "react";
export function GroupCountBadge({
  count,
  statusColor,
}: Readonly<{ count: number; statusColor: string | undefined }>): ReactNode {
  if (statusColor === undefined) return <Badge color="gray">{count}</Badge>;
  const style: CSSProperties & { "--status-badge-color": string } = {
    "--status-badge-color": statusColor,
  };
  return (
    <Badge className="status-count-badge" style={style}>
      {count}
    </Badge>
  );
}
