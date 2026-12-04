"use client";
import { ChevronRight, MoreHorizontal } from "lucide-react";
import { type DragEvent, Fragment, type ReactNode, useState } from "react";
import { GroupCountBadge } from "../../atoms/GroupCountBadge/GroupCountBadge.js";
export type BoardGroup<T> = Readonly<{ id: string; title: string; tasks: T[] }>;
export function TaskBoard<T extends { id: string }>({
  groups,
  rowGroups,
  canDrag,
  movingTaskId,
  statusColorsByGroupId,
  onMoveTask,
  renderCard,
}: Readonly<{
  groups: readonly BoardGroup<T>[];
  rowGroups?: readonly BoardGroup<T>[] | undefined;
  canDrag: boolean;
  movingTaskId: string | null;
  statusColorsByGroupId?: ReadonlyMap<string, string>;
  onMoveTask: (task: T, id: string, tasks: T[]) => void;
  renderCard: (task: T) => ReactNode;
}>): ReactNode {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dropTargetKey, setDropTargetKey] = useState<string | null>(null);
  const [collapsedRowIds, setCollapsedRowIds] = useState<ReadonlySet<string>>(() => new Set());
  const toggleRow = (rowId: string): void => {
    setCollapsedRowIds((current) => {
      const next = new Set(current);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      return next;
    });
  };
  const resetDrag = (): void => {
    setDraggedTaskId(null);
    setDropTargetKey(null);
  };
  const handleDragStart = (event: DragEvent<HTMLDivElement>, taskId: string): void => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", taskId);
    setDraggedTaskId(taskId);
  };
  const handleDragOver = (event: DragEvent<HTMLElement>, targetKey: string): void => {
    if (!canDrag || movingTaskId !== null) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDropTargetKey(targetKey);
  };
  const handleDrop = (event: DragEvent<HTMLElement>, group: BoardGroup<T>): void => {
    event.preventDefault();
    const droppedTaskId = event.dataTransfer.getData("text/plain") || draggedTaskId;
    const droppedTask = groups
      .flatMap((candidateGroup) => candidateGroup.tasks)
      .find((task) => task.id === droppedTaskId);
    if (!canDrag || movingTaskId !== null || droppedTask === undefined) {
      resetDrag();
      return;
    }
    resetDrag();
    void onMoveTask(droppedTask, group.id, group.tasks);
  };
  const renderTask = (task: T): ReactNode => (
    // biome-ignore lint/a11y/noStaticElementInteractions: This wrapper owns native drag events; the card contains a keyboard-accessible preview button.
    <div
      key={task.id}
      className={draggedTaskId === task.id ? "saved-task-drag dragging" : "saved-task-drag"}
      draggable={canDrag && movingTaskId === null}
      onDragStart={(event) => handleDragStart(event, task.id)}
      onDragEnd={resetDrag}
    >
      {renderCard(task)}
    </div>
  );

  if (rowGroups !== undefined) {
    return (
      <div className="saved-board-grouped-scroll">
        <div
          className="saved-board-grouped"
          style={{
            gridTemplateColumns: `repeat(${Math.max(groups.length, 1)}, minmax(250px, 1fr))`,
          }}
        >
          {groups.map((group) => (
            <div className="saved-board-column-head" key={group.id}>
              <strong>{group.title}</strong>
              <GroupCountBadge
                count={group.tasks.length}
                statusColor={statusColorsByGroupId?.get(group.id)}
              />
            </div>
          ))}
          {rowGroups.map((row) => {
            const rowTaskIds = new Set(row.tasks.map((task) => task.id));
            const collapsed = collapsedRowIds.has(row.id);
            return (
              <Fragment key={row.id}>
                <button
                  type="button"
                  className="saved-board-row-head"
                  aria-expanded={!collapsed}
                  onClick={() => toggleRow(row.id)}
                >
                  <ChevronRight size={13} aria-hidden="true" />
                  <strong>{row.title}</strong>
                  <span>{row.tasks.length}</span>
                  <MoreHorizontal size={15} aria-hidden="true" />
                </button>
                {!collapsed &&
                  groups.map((group) => {
                    const targetKey = `${row.id}:${group.id}`;
                    const cellTasks = group.tasks.filter((task) => rowTaskIds.has(task.id));
                    return (
                      <section
                        key={targetKey}
                        className={
                          dropTargetKey === targetKey
                            ? "saved-board-group-cell kanban-drop-target"
                            : "saved-board-group-cell"
                        }
                        aria-label={`${row.title}, ${group.title}`}
                        onDragOver={(event) => handleDragOver(event, targetKey)}
                        onDrop={(event) => handleDrop(event, group)}
                      >
                        {cellTasks.map(renderTask)}
                      </section>
                    );
                  })}
              </Fragment>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="saved-board">
      {groups.map((group) => (
        <section
          key={group.id}
          className={dropTargetKey === group.id ? "kanban-drop-target" : undefined}
          aria-label={group.title}
          onDragOver={(event) => handleDragOver(event, group.id)}
          onDrop={(event) => handleDrop(event, group)}
        >
          <div className="saved-group-head">
            <strong>{group.title}</strong>
            <GroupCountBadge
              count={group.tasks.length}
              statusColor={statusColorsByGroupId?.get(group.id)}
            />
          </div>
          <div className="saved-subgroup">{group.tasks.map(renderTask)}</div>
        </section>
      ))}
    </div>
  );
}
