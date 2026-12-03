import { Grid3X3 } from "lucide-react";
import { Fragment, type ReactNode } from "react";

type MatrixRow<T> = Readonly<{
  key: string;
  title: string | null;
  cells: readonly (readonly T[])[];
}>;
type MatrixData<T> = Readonly<{
  columns: readonly T[];
  groups: readonly { key: string; title: string | null; rows: readonly MatrixRow<T>[] }[];
}>;
export function TaskMatrix<T extends { id: string; title: string }>({
  matrix,
  primaryLabel,
  secondaryLabel,
  emptyPrimary,
  emptySecondary,
  emptyLabel,
  columnLabel,
  missingLabel,
  onOpenTask,
  renderCell,
}: Readonly<{
  matrix: MatrixData<T>;
  primaryLabel: string;
  secondaryLabel?: string | undefined;
  emptyPrimary: string;
  emptySecondary: string;
  emptyLabel: string;
  columnLabel: (task: T) => string;
  missingLabel: (cell: { column: string; task: string }) => string;
  onOpenTask: (task: T) => void;
  renderCell: (task: T) => ReactNode;
}>): ReactNode {
  if (matrix.columns.length === 0) {
    return (
      <div className="view-no-tasks">
        <Grid3X3 size={24} />
        <strong>{emptyLabel}</strong>
      </div>
    );
  }

  return (
    <div className="template-matrix-scroll">
      <table className="template-matrix">
        <thead>
          <tr>
            <th className="matrix-primary-heading" scope="col">
              {primaryLabel}
            </th>
            {secondaryLabel !== undefined && (
              <th className="matrix-secondary-heading" scope="col">
                {secondaryLabel}
              </th>
            )}
            {matrix.columns.map((task) => (
              <th scope="col" key={task.id} title={task.title}>
                <button
                  type="button"
                  className="template-matrix-column-title"
                  aria-label={columnLabel(task)}
                  onClick={() => onOpenTask(task)}
                >
                  {task.title}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        {matrix.groups.map((group) => (
          <tbody key={group.key}>
            {group.rows.map((row, rowIndex) => (
              <tr key={row.key}>
                {rowIndex === 0 && (
                  <th
                    className="matrix-primary-heading"
                    scope={secondaryLabel === undefined ? "row" : "rowgroup"}
                    rowSpan={group.rows.length}
                  >
                    {group.title ?? emptyPrimary}
                  </th>
                )}
                {secondaryLabel !== undefined && (
                  <th className="matrix-secondary-heading" scope="row">
                    {row.title ?? emptySecondary}
                  </th>
                )}
                {row.cells.map((tasks, index) => {
                  const column = matrix.columns[index];
                  if (column === undefined) return null;
                  if (tasks.length === 0) {
                    return (
                      <td key={column.id}>
                        <button
                          type="button"
                          className="template-matrix-cell missing"
                          disabled
                          aria-label={missingLabel({
                            column: column.title,
                            task:
                              secondaryLabel === undefined
                                ? (group.title ?? emptyPrimary)
                                : (row.title ?? emptySecondary),
                          })}
                        >
                          —
                        </button>
                      </td>
                    );
                  }
                  return (
                    <td key={column.id}>
                      {tasks.map((task) => (
                        <Fragment key={task.id}>{renderCell(task)}</Fragment>
                      ))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
