import type { CSSProperties, ReactNode } from "react";

type TaskStatusIndicatorSize = "xs" | "sm" | "md";

export function TaskStatusIndicator({
  color = "#A1A1AA",
  size = "sm",
}: Readonly<{
  color?: string | null | undefined;
  size?: TaskStatusIndicatorSize;
}>): ReactNode {
  const style: CSSProperties & { "--task-status-color": string } = {
    "--task-status-color": color ?? "#A1A1AA",
  };
  return <span className={`task-status-indicator ${size}`} aria-hidden="true" style={style} />;
}
