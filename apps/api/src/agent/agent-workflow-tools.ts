import type { IntegrationAgentToolDefinition } from "@task/integration-sdk";

export const workflowTools = [
  {
    name: "project_list",
    readOnly: true,
    description:
      "List the real active projects visible to the current user in the current workspace. Use this instead of guessing project names or ids.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
  {
    name: "member_list",
    readOnly: true,
    description:
      "List every member of the current workspace with the internal userId plus human-readable display name, email, and Telegram username. Use this whenever the user asks about workspace members or refers to a person by name, email, or Telegram username and another tool needs that person's internal userId. Match the person using the human-readable fields, use userId only in later tool calls, and never show internal ids to the user.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
  {
    name: "task_list",
    readOnly: true,
    description:
      "List active tasks in a real project visible to the current user, optionally filtered by an internal assigneeUserId. For a named person, call member_list first, select the matching member by display name, email, or Telegram username, then pass that member's exact userId as assigneeUserId so the backend returns only their tasks. Never show internal ids to the user. Omit projectId only when the server supplied a selected project.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        assigneeUserId: {
          type: "string",
          format: "uuid",
          description:
            "Exact internal userId selected from member_list. Required when the user asks for tasks assigned to a named person.",
        },
        projectId: { type: "string", format: "uuid" },
      },
    },
  },
  {
    name: "status_list",
    readOnly: true,
    description:
      "List the exact statuses configured for a real project, including the id used by tasks and its human-readable name. Use this to map task statusId values before reporting task statuses.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        projectId: { type: "string", format: "uuid" },
      },
    },
  },
  {
    name: "telegram_history_read",
    readOnly: true,
    description:
      "Read recent text messages saved from the current Telegram chat and topic. This tool is the only source of Telegram chat history. You MUST call it before answering whenever the request cannot be answered from the current message alone and depends on earlier messages, including requests to summarize a discussion, extract decisions or action items, continue something discussed earlier, or resolve references to prior conversation. Apply this rule semantically in every language; do not rely on particular keywords. Never claim that chat history is empty or unavailable unless this tool returned that result. If access is disabled, clearly tell the user to enable 'Доступ к истории переписки' in this chat's tAsk settings; only messages received after enabling can be read.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 50,
          description: "Maximum number of recent messages to return. Defaults to 30.",
        },
      },
    },
  },
  {
    name: "task_skill_create",
    readOnly: false,
    description:
      "Create a reusable task template in the current workspace. Each subtask describes a step that will be created whenever the template is applied to a root task.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        name: { type: "string", minLength: 1 },
        description: { type: ["string", "null"] },
        aliases: {
          type: "array",
          maxItems: 50,
          items: { type: "string", minLength: 1 },
        },
        subtasks: {
          type: "array",
          minItems: 1,
          maxItems: 50,
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              title: { type: "string", minLength: 1 },
              description: { type: ["string", "null"] },
              labels: {
                type: "array",
                maxItems: 50,
                items: { type: "string", minLength: 1 },
              },
            },
            required: ["title"],
          },
        },
      },
      required: ["name", "subtasks"],
    },
  },
  {
    name: "project_create",
    readOnly: false,
    description:
      "Create a real project in the current workspace. When the user asks for a project with a named list of peer tasks (for example 8 songs), include every item in tasks so each becomes an independent root task. Never create a container task named after the project.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        title: { type: "string", minLength: 1 },
        description: { type: ["string", "null"] },
        taskTypeHint: {
          type: "string",
          minLength: 1,
          description:
            "The shared type of every listed task, for example 'песня'. Used to resolve a task template independently for each task.",
        },
        taskSkillId: { type: "string", format: "uuid" },
        tasks: {
          type: "array",
          minItems: 0,
          maxItems: 100,
          description:
            "Every independent root task requested inside the new project. Use an empty array only when the user requested no tasks.",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              title: { type: "string", minLength: 1 },
              description: { type: ["string", "null"] },
            },
            required: ["title"],
          },
        },
      },
      required: ["title"],
    },
  },
  {
    name: "task_create",
    readOnly: false,
    description:
      "Create a real task in a project. The backend automatically checks matching task templates: it creates a plain task without subtasks when none match, applies the only match, and returns candidates without creating anything when several match. If the user is choosing from candidates previously offered by the agent, pass the chosen taskSkillId.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        projectId: { type: "string", format: "uuid" },
        title: { type: "string", minLength: 1 },
        description: { type: ["string", "null"] },
        taskSkillId: { type: "string", format: "uuid" },
      },
      required: ["projectId", "title"],
    },
  },
  {
    name: "task_lookup",
    readOnly: true,
    description:
      "Resolve a task reference to the real projectId and taskId required by mutation tools. The reference may be a task URL, UUID, issue identifier such as ZNA-26, or task title. If candidates are returned, use their context to choose one and call task_lookup again with its taskId. If no task is found, ask the user for a more precise reference.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        reference: { type: "string", minLength: 1 },
      },
      required: ["reference"],
    },
  },
  {
    name: "task_set_status",
    readOnly: false,
    description:
      "Set a task status by its human-readable project status name. Pass null to remove the status. The backend resolves the name only among statuses of the selected project.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        projectId: { type: "string", format: "uuid" },
        taskId: { type: "string", format: "uuid" },
        statusName: { type: ["string", "null"] },
      },
      required: ["projectId", "taskId", "statusName"],
    },
  },
  {
    name: "task_set_assignee",
    readOnly: false,
    description:
      "Assign a task to a workspace member by human-readable name, email, or Telegram username. Pass null to unassign. The backend resolves the member inside the current workspace and refuses ambiguous matches.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        projectId: { type: "string", format: "uuid" },
        taskId: { type: "string", format: "uuid" },
        assignee: { type: ["string", "null"] },
      },
      required: ["projectId", "taskId", "assignee"],
    },
  },
] as const satisfies readonly IntegrationAgentToolDefinition[];
