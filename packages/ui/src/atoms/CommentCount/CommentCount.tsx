import { MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
export function CommentCount({
  count,
  label,
}: Readonly<{ count: number; label: string }>): ReactNode {
  return (
    <span className="task-comment-count" title={label}>
      <MessageCircle size={13} aria-hidden="true" />
      {count}
    </span>
  );
}
