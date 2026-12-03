import { Card } from "@radix-ui/themes";
import type { ReactNode } from "react";

type TaskItemProps = Readonly<{
  layout: "row" | "card";
  title: string;
  moving?: boolean;
  previewLabel: string;
  onOpen: () => void;
  identifier: ReactNode;
  status: ReactNode;
  assignee?: ReactNode;
  chart?: ReactNode;
  subtaskLabel?: string | undefined;
  legend?: ReactNode;
  properties?: ReactNode;
  comments?: ReactNode;
}>;
export function TaskItem({
  layout,
  title,
  moving,
  previewLabel,
  onOpen,
  identifier,
  status,
  assignee,
  chart,
  subtaskLabel,
  legend,
  properties,
  comments,
}: TaskItemProps): ReactNode {
  const preview = (
    <button
      className="task-preview-button"
      type="button"
      aria-label={previewLabel}
      onClick={onOpen}
    />
  );
  const footer = (
    <>
      {legend}
      {properties}
      {comments}
    </>
  );
  if (layout === "row")
    return (
      <div className="saved-task-line">
        {preview}
        {status}
        {identifier}
        <strong className="saved-task-line-title">{title}</strong>
        {footer}
      </div>
    );
  return (
    <Card className={moving ? "saved-task-card moving" : "saved-task-card"}>
      {chart}
      {preview}
      <div className="saved-task-card-head">
        {identifier}
        {assignee}
      </div>
      <div className="saved-task-card-title">
        {status}
        <strong>{title}</strong>
      </div>
      {subtaskLabel && <small>{subtaskLabel}</small>}
      {footer}
    </Card>
  );
}
