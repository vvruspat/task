import { MessageSquare } from "lucide-react";
import type { ReactNode } from "react";
export function CommentCount({
  count,
  label,
}: Readonly<{ count: number; label: string }>): ReactNode {
  return (
    <span className="task-comment-count" title={label}>
      <MessageSquare size={12} aria-hidden="true" />
      {count}
    </span>
  );
}
