import * as z from "zod/v4";
import type { UpdateTaskInput } from "./backend-client.js";

const projectScope = {
  workspaceId: z.string().uuid(),
  projectId: z.string().uuid(),
  userId: z.string().uuid(),
};
const taskScope = { ...projectScope, taskId: z.string().uuid() };

const updateFields = {
  title: z.string().trim().min(1).exactOptional(),
  component: z.string().trim().nullable().exactOptional(),
  description: z.string().trim().nullable().exactOptional(),
  labels: z
    .array(z.string().trim().min(1))
    .exactOptional()
    .describe("Replace just the labels. Send [] to clear."),
  metadata: z
    .record(z.string(), z.unknown())
    .exactOptional()
    .describe("Replace the entire metadata object. Explicit labels take precedence."),
} satisfies Record<keyof UpdateTaskInput, z.ZodType>;

export const taskUpdateBody = z.object(updateFields);
const taskUpdateInputSchema = { ...taskScope, ...updateFields };

const taskMoveInputSchema = {
  ...taskScope,
  parentTaskId: z.string().uuid().nullable(),
  position: z.string().regex(/^-?\d+(\.\d+)?$/),
};

const taskAddSubtasksInputSchema = {
  ...taskScope,
  subtasks: z
    .array(
      z.object({
        title: z.string().min(1),
        component: z.string().nullable().optional(),
        description: z.string().nullable().optional(),
        position: z
          .string()
          .regex(/^-?\d+(\.\d+)?$/)
          .nullable()
          .optional(),
        dueAt: z.string().datetime({ offset: true }).nullable().optional(),
        metadata: z.record(z.string(), z.unknown()).optional(),
      }),
    )
    .min(1),
};

const taskSetDueDateInputSchema = {
  ...taskScope,
  dueAt: z.string().datetime({ offset: true }).nullable(),
};

const attachmentCreateLinkInputSchema = {
  ...taskScope,
  url: z.string().url(),
  title: z.string().nullable().optional(),
};

export const sharedMcpTools = {
  task_update: {
    name: "task.update",
    annotations: { readOnlyHint: false },
    title: "Update task",
    description:
      "Update a task or subtask title, description, component, labels, or metadata. Use the dedicated status, assignee, due-date, and move tools for those changes.",
    inputSchema: taskUpdateInputSchema,
  },
  task_move: {
    name: "task.move",
    annotations: { readOnlyHint: false },
    title: "Move task",
    description:
      "Move a task within its project. Read the current parent and position first and preserve any value the user did not ask to change. Send a null parent to move to the project root.",
    inputSchema: taskMoveInputSchema,
  },
  task_add_subtasks: {
    name: "task.add_subtasks",
    annotations: { readOnlyHint: false },
    title: "Add subtasks",
    description:
      "Create one or more explicitly requested component steps under an active task. Never invent subtasks when no template matches. Use the template workflow for stored steps.",
    inputSchema: taskAddSubtasksInputSchema,
  },
  task_set_due_date: {
    name: "task.set_due_date",
    annotations: { readOnlyHint: false },
    title: "Set task due date",
    description: "Set or clear one visible task due date.",
    inputSchema: taskSetDueDateInputSchema,
  },
  task_add_link_attachment: {
    name: "attachment.add_link",
    annotations: { readOnlyHint: false },
    title: "Add link attachment",
    description: "Attach one http or https link to a writable task.",
    inputSchema: attachmentCreateLinkInputSchema,
  },
  project_get: {
    name: "project.get",
    annotations: { readOnlyHint: true },
    title: "Get project",
    description: "Get one visible project in a workspace.",
    inputSchema: projectScope,
  },
} as const;
