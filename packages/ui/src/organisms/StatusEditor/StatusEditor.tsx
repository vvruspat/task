"use client";
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button, Card, Flex, IconButton, Text, TextField } from "@radix-ui/themes";
import type { WorkspaceStatus } from "@task/api-client";
import { GripVertical, Plus, Save, Trash2 } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/i18n.js";
export type MutateStatus = (
  status: WorkspaceStatus,
  method: "PATCH" | "DELETE",
  body: { name: string; color: string; isDone: boolean } | null,
) => Promise<void>;
export function StatusEditor({
  orderedStatuses,
  persistOrder,
  onMutate,
  newName,
  newColor,
  setNewColor,
  setNewName,
  busy,
  error,
  createStatus,
}: Readonly<{
  orderedStatuses: WorkspaceStatus[];
  persistOrder: (statuses: WorkspaceStatus[]) => void;
  onMutate: MutateStatus;
  newName: string;
  newColor: string;
  setNewColor: (value: string) => void;
  setNewName: (value: string) => void;
  busy: boolean;
  error: string | null;
  createStatus: () => void;
}>): ReactNode {
  const { t } = useI18n();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function finishDrag(event: DragEndEvent): void {
    if (event.over === null || event.active.id === event.over.id) return;
    const sourceIndex = orderedStatuses.findIndex((status) => status.id === event.active.id);
    const targetIndex = orderedStatuses.findIndex((status) => status.id === event.over?.id);
    if (sourceIndex < 0 || targetIndex < 0) return;
    void persistOrder(arrayMove(orderedStatuses, sourceIndex, targetIndex));
  }

  return (
    <Card className="panel">
      <Flex direction="column" gap="4">
        <div>
          <Text as="div" size="3" weight="bold">
            {t("statuses.title")}
          </Text>
          <Text as="div" size="2" color="gray">
            {t("statuses.subtitle")}
          </Text>
        </div>
        <DndContext collisionDetection={closestCenter} sensors={sensors} onDragEnd={finishDrag}>
          <SortableContext
            items={orderedStatuses.map((status) => status.id)}
            strategy={verticalListSortingStrategy}
          >
            <Flex asChild direction="column" gap="2">
              <ul className="project-status-list">
                {orderedStatuses.map((status) => (
                  <SortableProjectStatusRow
                    busy={busy}
                    key={status.id}
                    onMutate={onMutate}
                    status={status}
                  />
                ))}
              </ul>
            </Flex>
          </SortableContext>
        </DndContext>
        <Flex align="center" gap="2" wrap="wrap">
          <input
            className="status-color-input"
            type="color"
            aria-label={t("statuses.newColor")}
            value={newColor}
            onChange={(event) => setNewColor(event.target.value)}
          />
          <TextField.Root
            aria-label={t("statuses.newName")}
            placeholder={t("statuses.new")}
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
          />
          <Button
            disabled={busy || newName.trim().length === 0}
            onClick={() => void createStatus()}
          >
            <Plus size={14} /> {t("common.add")}
          </Button>
        </Flex>
        {error !== null && (
          <Text color="red" size="2">
            {error}
          </Text>
        )}
      </Flex>
    </Card>
  );
}
function SortableProjectStatusRow({
  busy,
  status,
  onMutate,
}: Readonly<{
  busy: boolean;
  status: WorkspaceStatus;
  onMutate: MutateStatus;
}>): ReactNode {
  const { t } = useI18n();
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: status.id, disabled: busy });
  const style: CSSProperties = {
    opacity: isDragging ? 0.45 : 1,
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : undefined,
  };

  return (
    <li className="project-status-row" ref={setNodeRef} style={style}>
      <ProjectStatusRow
        status={status}
        onMutate={onMutate}
        dragHandle={
          <IconButton
            {...attributes}
            {...listeners}
            aria-label={t("statuses.reorder", { name: status.name })}
            disabled={busy}
            ref={setActivatorNodeRef}
            variant="ghost"
          >
            <GripVertical size={16} />
          </IconButton>
        }
      />
    </li>
  );
}

function ProjectStatusRow({
  status,
  onMutate,
  dragHandle,
}: Readonly<{
  status: WorkspaceStatus;
  onMutate: MutateStatus;
  dragHandle: ReactNode;
}>): ReactNode {
  const { t } = useI18n();
  const [name, setName] = useState(status.name);
  const [color, setColor] = useState(status.color);
  const [busy, setBusy] = useState(false);
  const required = isRequiredStatusName(status.name);
  const changed = name.trim() !== status.name || color.toLowerCase() !== status.color.toLowerCase();

  useEffect(() => {
    setName(status.name);
    setColor(status.color);
  }, [status.color, status.name]);

  async function save(): Promise<void> {
    if (!changed || name.trim().length === 0) return;
    setBusy(true);
    try {
      await onMutate(status, "PATCH", { name: name.trim(), color, isDone: status.isDone });
    } finally {
      setBusy(false);
    }
  }

  async function remove(): Promise<void> {
    setBusy(true);
    try {
      await onMutate(status, "DELETE", null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Flex align="center" gap="2" wrap="wrap">
      {dragHandle}
      <input
        className="status-color-input"
        type="color"
        aria-label={t("statuses.color", { name: status.name })}
        value={color}
        onChange={(event) => setColor(event.target.value)}
      />
      <TextField.Root
        aria-label={t("statuses.name", { name: status.name })}
        disabled={required}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      {changed && (
        <IconButton disabled={busy || name.trim().length === 0} onClick={() => void save()}>
          <Save size={14} />
        </IconButton>
      )}
      <IconButton
        color="red"
        variant="soft"
        disabled={busy || required}
        aria-label={t("statuses.delete", { name: status.name })}
        onClick={() => void remove()}
      >
        <Trash2 size={14} />
      </IconButton>
    </Flex>
  );
}

function isRequiredStatusName(name: string): boolean {
  return ["backlog", "in progress"].includes(
    name.normalize("NFKC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("en"),
  );
}
