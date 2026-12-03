import { Badge, Card } from "@radix-ui/themes";
import { Fragment, type ReactNode } from "react";
import type { BoardGroup } from "../TaskBoard/TaskBoard.js";
export function GroupedList<T extends { id: string }>({
  groups,
  getSubgroups,
  showSubgroups,
  renderItem,
}: Readonly<{
  groups: readonly BoardGroup<T>[];
  getSubgroups: (group: BoardGroup<T>) => readonly BoardGroup<T>[];
  showSubgroups: boolean;
  renderItem: (item: T) => ReactNode;
}>): ReactNode {
  return (
    <Card className="saved-list">
      {groups.map((group) => (
        <section key={group.id}>
          <div className="saved-list-group">
            <strong>{group.title}</strong>
            <Badge color="gray">{group.tasks.length}</Badge>
          </div>
          {getSubgroups(group).map((subgroup) => (
            <div key={subgroup.id}>
              {showSubgroups && <div className="saved-list-subgroup">{subgroup.title}</div>}
              {subgroup.tasks.map((task) => (
                <Fragment key={task.id}>{renderItem(task)}</Fragment>
              ))}
            </div>
          ))}
        </section>
      ))}
    </Card>
  );
}
