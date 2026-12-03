import { Badge, Card } from "@radix-ui/themes";
import type { ReactNode } from "react";
import { TaskStatusIndicator } from "../../atoms/TaskStatusIndicator/TaskStatusIndicator.js";
export function KanbanColumn({
  title,
  color,
  tasks,
  emptyDescription,
}: Readonly<{
  title: string;
  color?: string;
  tasks: readonly { id: string; title: string; description?: string | null }[];
  emptyDescription: string;
}>): ReactNode {
  return (
    <section>
      <div className="board-heading">
        <strong className="board-heading-title">
          <TaskStatusIndicator color={color} size="xs" />
          {title}
        </strong>
        <Badge>{tasks.length}</Badge>
      </div>
      {tasks.map((task) => (
        <Card key={task.id} className="kanban-card">
          <span className="task-status-label">
            <TaskStatusIndicator color={color} size="sm" />
            <strong>{task.title}</strong>
          </span>
          <small>{task.description ?? emptyDescription}</small>
        </Card>
      ))}
    </section>
  );
}
