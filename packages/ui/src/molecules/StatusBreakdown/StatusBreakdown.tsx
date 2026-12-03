import type { ReactNode } from "react";
import { TaskStatusIndicator } from "../../atoms/TaskStatusIndicator/TaskStatusIndicator.js";
export type StatusSlice = Readonly<{ id: string; label: string; color: string; count: number }>;
export function StatusBreakdown({
  slices,
  compact = false,
  mode = "both",
  label,
}: Readonly<{
  slices: readonly StatusSlice[];
  compact?: boolean;
  mode?: "both" | "chart" | "legend";
  label: string;
}>): ReactNode {
  if (!slices.some((slice) => slice.count > 0)) return null;
  const chart = (
    <div className="subtask-status-chart" role="img" aria-label={label}>
      {slices.map((slice) => (
        <span
          key={slice.id}
          title={`${slice.label}: ${slice.count}`}
          style={{
            backgroundColor: slice.color,
            flexGrow: slice.count,
          }}
        />
      ))}
    </div>
  );

  if (mode === "chart") return chart;

  return (
    <div className={compact ? "subtask-status-summary compact" : "subtask-status-summary"}>
      {mode === "both" && chart}
      <div className="subtask-status-legend" aria-hidden="true">
        {slices.map((slice) => (
          <span className="subtask-status-legend-item" key={slice.id}>
            <TaskStatusIndicator color={slice.color} size="xs" />
            <span>{slice.label}</span>
            <strong>{slice.count}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}
