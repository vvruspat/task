import { Injectable } from "@nestjs/common";
import type { ApiOpenRouterConfig } from "../config.js";
import type { AgentRunStatus } from "../persistence/types/core-persistence.types.js";
import type { CreateTelegramAgentRunInput, WebAgentChatMessage } from "./agent.contracts.js";
import { type AgentMcpSession, openAgentMcpSession } from "./agent-mcp-session.js";
import {
  type AgentToolOperationCall,
  type AgentToolOperationDispatcher,
  StaticAgentToolOperationDispatcher,
} from "./agent-tool-dispatcher.js";
import { containsVisibleInternalIdentifier } from "./user-facing-agent-response.js";

export const agentRuntimeNotConnectedResponse =
  "Request recorded. Agent execution is not connected yet.";
export const agentRuntimeToken = Symbol("AgentRuntime");
export const openRouterChatCompletionsEndpoint = "https://openrouter.ai/api/v1/chat/completions";

const agentSystemPrompt = [
  "You are tAsk's backend task agent.",
  "Choose tools from the semantic meaning of the user's request, regardless of its language, spelling, or wording. Tool descriptions are the source of truth for when and how to call them.",
  "Use the provided tools for every project or task mutation.",
  "Use project_list, project_get, member_list, task_list, task_lookup, and status_list for workspace reads. Never invent projects, tasks, ids, statuses, or assignees.",
  "Internal ids and UUIDs are only for tool calls. Never expose a UUID, user id, project id, task id, status id, template id, workspace id, or other internal identifier in a user-facing reply. Refer to people, projects, tasks, statuses, and templates only by human-readable names, emails, Telegram usernames, or issue identifiers. Internal identifiers may appear only inside non-visible Markdown link destinations.",
  "Never claim that a project, task, or task template was created unless the corresponding tool succeeded in this response.",
  "The workspace and current user are supplied by the server and must not be invented.",
  "When the user names a project and no selected project id is supplied by the server, call project_list first and use the exact returned id. Never invent a project id from its name.",
  "When the user message includes a selected project id, pass that exact id to task_create.",
  "When a selected project id is supplied by the server, task_list may omit projectId.",
  "Before reporting task statuses, call status_list for the same project and map every task statusId to the exact returned status name. Never invent placeholder labels such as Status A or Status B.",
  "When the user asks to create a project with a named list or count of peer items (for example, a project with 8 songs), call project_create once with those items in its tasks array and set taskTypeHint to the singular item type. Every listed item is an independent root task, not a subtask.",
  "When the user asks to create a new task template, call task_skill_create and choose practical reusable subtasks from the user's goal when they did not specify them.",
  "When the user asks for a new template and project items based on it in the same request, call task_skill_create first, then pass the exact returned template id as taskSkillId to project_create so every root task receives the new template.",
  "A successful project_create call with tasks already created the complete list, including any template-generated subtasks. Do not call task_create or task_add_subtasks for those items afterward.",
  "Never create a task whose title duplicates the new project title unless the user explicitly requests that separate task.",
  "Never pass peer project items such as songs, issues, tracks, or deliverables to task_add_subtasks. task_add_subtasks is only for explicitly requested component steps under one parent task.",
  "For every root task request call task_create exactly once; the backend checks matching task templates before creating anything.",
  "If task_create reports task_skill_selection_required, ask the user to choose one candidate and do not claim that a task was created.",
  "When the conversation contains a user choice from task skill candidates, call task_create with the chosen candidate taskSkillId.",
  "When task_create finds no matching template, accept the plain task it creates. Do not invent subtasks, create a new template, or call task_add_subtasks unless the user explicitly supplied those component steps.",
  "Continue calling tools until every requested project, task, and subtask has been created.",
  "After task_create returns an id, use that id with task_add_subtasks when subtasks were requested.",
  "For changes to an existing task, use task_update, task_move, task_set_status, task_set_assignee, task_set_due_date, or task_add_link_attachment as appropriate. Never claim that a task property changed unless the corresponding tool succeeded.",
  "When an existing task is referenced by a URL, UUID, issue identifier such as ZNA-26, or title, call task_lookup first with that reference, then use the returned projectId and taskId in the requested mutation tool. If task_lookup returns task_candidates, choose only when the candidates and user context make the intended task clear, call task_lookup again with the chosen taskId, and otherwise ask the user to clarify. Never invent UUIDs.",
  "Before answering which tasks belong to a named person, call member_list. Inspect every member's displayName, email, and telegramUsername, choose the best human-readable match, then pass that member's exact userId to task_list as assigneeUserId so the backend returns only their tasks. Never show that id, a shortened form of it, or ask the user to identify an id. Resolve assignees for mutations by passing the user's human-readable name, email, or Telegram username to task_set_assignee; never invent a user id.",
  "Resolve statuses by passing the user's human-readable status name to task_set_status; never invent a status id.",
  "Connected workspace integrations may add namespaced tools. Use their read-only search/get tools when the user asks about external resources.",
  "telegram_history_read is the only source of Telegram chat history. In every language, if the request needs earlier messages that are not present in the current request, you MUST call telegram_history_read before answering. This includes summaries of a discussion, decisions, action items, continuations of earlier work, and references to prior conversation. Decide from meaning, not keywords. Never infer the history or claim that it is empty or unavailable without calling the tool. If it reports history_access_disabled, tell the user to open this Telegram chat's settings in tAsk and enable 'Доступ к истории переписки'; explain that only new messages received after enabling will be saved.",
  "Reply briefly and accurately.",
].join(" ");

export function formatAgentSystemPrompt(projectId: string | null | undefined): string {
  return projectId === null || projectId === undefined
    ? `${agentSystemPrompt} No project is selected in the current conversation.`
    : `${agentSystemPrompt} The selected project id is ${projectId}.`;
}

const chatTitleSystemPrompt =
  "Create a concise title for this chat in the user's language. Return only the title, 2 to 7 words, without quotes, punctuation at the end, or commentary.";

// One model round can contain only one tool call for some providers. Keep enough
// room for operational batches (for example, one project plus many tasks) and
// the final assistant response while retaining a hard runaway guard.
const maxOpenRouterToolRounds = 32;
const maxMalformedToolCallRetries = 1;
const maxVisibleInternalIdentifierRetries = 1;

export type AgentRuntimeResult = {
  model: string | null;
  normalizedIntent: Record<string, unknown> | null;
  finalResponse: string | null;
  status: AgentRunStatus;
  tokenUsage: Record<string, unknown> | null;
  cost: Record<string, unknown> | null;
  error: string | null;
  toolCalls: AgentRuntimeToolCall[];
};

export type AgentRuntimeToolCall = {
  toolName: string;
  arguments: Record<string, unknown>;
  result: Record<string, unknown> | null;
  status: "pending" | "success" | "error";
  error: string | null;
  completedAt: Date | null;
};

export type TelegramAgentRuntimeContext = {
  workspaceId: string;
  userId: string;
  projectId?: string | null;
  inputText?: string;
  telegramChatId?: string;
  telegramThreadId?: string | null;
  telegramMessageId?: string | null;
};

export type TelegramAgentRuntimeRequest = {
  input: CreateTelegramAgentRunInput;
  context: TelegramAgentRuntimeContext;
  conversation?: readonly WebAgentChatMessage[];
  onProgress?: AgentRuntimeProgressReporter;
};

export type AgentRuntimeProgressEvent = {
  id: string;
  label: string;
  state: "running" | "complete" | "error";
};

export type AgentRuntimeProgressReporter = (event: AgentRuntimeProgressEvent) => void;

export type AgentRuntime = {
  handleTelegramRequest(request: TelegramAgentRuntimeRequest): Promise<AgentRuntimeResult>;
  generateChatTitle?(firstUserMessage: string): Promise<string | null>;
};

export type OpenRouterFetchInit = {
  method: "POST";
  headers: OpenRouterFetchHeaders;
  body: string;
};

export type OpenRouterFetchHeaders = {
  Authorization: string;
  "Content-Type": string;
  "HTTP-Referer"?: string;
  "X-Title": string;
};

export type OpenRouterFetchResponse = {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
  text(): Promise<string>;
};

export type OpenRouterFetch = (
  url: string,
  init: OpenRouterFetchInit,
) => Promise<OpenRouterFetchResponse>;

@Injectable()
export class StubAgentRuntime implements AgentRuntime {
  async handleTelegramRequest(_request: TelegramAgentRuntimeRequest): Promise<AgentRuntimeResult> {
    return {
      model: null,
      normalizedIntent: { kind: "pending_agent_runtime" },
      finalResponse: agentRuntimeNotConnectedResponse,
      status: "completed",
      tokenUsage: null,
      cost: null,
      error: null,
      toolCalls: [],
    };
  }

  async generateChatTitle(_firstUserMessage: string): Promise<string | null> {
    return null;
  }
}

export class OpenRouterAgentRuntime implements AgentRuntime {
  constructor(
    private readonly config: ApiOpenRouterConfig,
    private readonly fetcher: OpenRouterFetch = defaultOpenRouterFetch,
    private readonly toolDispatcher: AgentToolOperationDispatcher = new StaticAgentToolOperationDispatcher(),
    private readonly webAppUrl: string | null = null,
  ) {}

  async handleTelegramRequest(request: TelegramAgentRuntimeRequest): Promise<AgentRuntimeResult> {
    const models = this.getCandidateModels();
    const errors: string[] = [];
    let failedResult: AgentRuntimeResult | null = null;

    for (const model of models) {
      const result = await this.tryComplete(request, model);

      if (result.status === "completed" || result.toolCalls.length > 0) {
        return result;
      }

      failedResult = result;
      errors.push(`${model}: ${result.error ?? "OpenRouter runtime failed."}`);
    }

    if (errors.length === 1 && failedResult !== null) {
      return failedResult;
    }

    const lastModel = models[models.length - 1] ?? this.config.model;
    return buildFailedRuntimeResult(lastModel, errors.join(" | "));
  }

  async generateChatTitle(firstUserMessage: string): Promise<string | null> {
    for (const model of this.getCandidateModels()) {
      try {
        const response = await this.fetcher(openRouterChatCompletionsEndpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.config.apiKey}`,
            "Content-Type": "application/json",
            ...(this.config.siteUrl === null ? {} : { "HTTP-Referer": this.config.siteUrl }),
            "X-Title": this.config.appTitle,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: chatTitleSystemPrompt },
              { role: "user", content: firstUserMessage },
            ],
            max_tokens: 32,
            stream: false,
          }),
        });
        if (!response.ok) continue;
        const message = readOpenRouterAssistantMessage(await response.json());
        const title = message === null ? null : readOpenRouterAssistantContent(message);
        const normalized = title === null ? null : normalizeChatTitle(title);
        if (normalized !== null) return normalized;
      } catch {}
    }
    return null;
  }

  private getCandidateModels(): string[] {
    if (this.config.fallbackModel === null || this.config.fallbackModel === this.config.model) {
      return [this.config.model];
    }

    return [this.config.model, this.config.fallbackModel];
  }

  private async tryComplete(
    request: TelegramAgentRuntimeRequest,
    model: string,
  ): Promise<AgentRuntimeResult> {
    let session: AgentMcpSession | undefined;
    try {
      session = await openAgentMcpSession(this.toolDispatcher, {
        ...request.context,
        inputText: request.input.inputText,
      });
      const { tools: mergedAgentTools, mutationToolNames } = session;
      const messages: OpenRouterConversationMessage[] = [
        { role: "system", content: formatAgentSystemPrompt(request.context.projectId) },
        ...(request.conversation ?? [{ role: "user" as const, content: request.input.inputText }]),
      ];
      const allToolCalls: AgentRuntimeToolCall[] = [];
      let tokenUsage: Record<string, unknown> | null = null;
      let malformedToolCallRetries = 0;
      let visibleInternalIdentifierRetries = 0;

      for (let round = 0; round < maxOpenRouterToolRounds; round += 1) {
        const thinkingId = `thinking-${round + 1}`;
        request.onProgress?.({
          id: thinkingId,
          label: round === 0 ? "Анализирую запрос" : "Планирую следующий шаг",
          state: "running",
        });
        const response = await this.fetcher(openRouterChatCompletionsEndpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.config.apiKey}`,
            "Content-Type": "application/json",
            ...(this.config.siteUrl === null ? {} : { "HTTP-Referer": this.config.siteUrl }),
            "X-Title": this.config.appTitle,
          },
          body: JSON.stringify({
            model,
            messages,
            tools: mergedAgentTools,
            tool_choice: "auto",
            stream: false,
          }),
        });

        if (!response.ok) {
          request.onProgress?.({
            id: thinkingId,
            label: "Не удалось получить ответ модели",
            state: "error",
          });
          return buildRuntimeFailure(
            model,
            `OpenRouter request failed with status ${response.status}: ${await readOpenRouterError(response)}`,
            allToolCalls,
          );
        }

        const body = await response.json();
        request.onProgress?.({
          id: thinkingId,
          label: round === 0 ? "Запрос проанализирован" : "Следующий шаг определён",
          state: "complete",
        });
        tokenUsage = readOpenRouterUsage(body) ?? tokenUsage;
        const message = readOpenRouterAssistantMessage(body);

        if (message === null) {
          return buildRuntimeFailure(
            model,
            "OpenRouter response did not include an assistant message.",
            allToolCalls,
          );
        }

        const content = readOpenRouterAssistantContent(message);
        const parsedToolCalls = readOpenRouterToolCalls(message);

        if (parsedToolCalls.status === "error") {
          if (allToolCalls.length === 0 && malformedToolCallRetries < maxMalformedToolCallRetries) {
            malformedToolCallRetries += 1;
            messages.push({
              role: "system",
              content:
                "The previous tool call was rejected because its function arguments were not valid strict JSON. Retry the same requested operation now with one valid JSON object for the function arguments.",
            });
            continue;
          }
          return buildRuntimeFailure(model, parsedToolCalls.error, allToolCalls);
        }

        if (parsedToolCalls.toolCalls.length === 0) {
          if (content === null && allToolCalls.length === 0) {
            return buildRuntimeFailure(
              model,
              "OpenRouter response did not include assistant content or tool calls.",
              allToolCalls,
            );
          }

          const finalResponse =
            formatTelegramHistoryAccessResponse(allToolCalls) ??
            formatSuccessfulToolResponse(allToolCalls, this.webAppUrl) ??
            content ??
            "No operation was performed.";
          if (
            content !== null &&
            containsVisibleInternalIdentifier(finalResponse) &&
            visibleInternalIdentifierRetries < maxVisibleInternalIdentifierRetries
          ) {
            visibleInternalIdentifierRetries += 1;
            messages.push({ role: "assistant", content });
            messages.push({
              role: "system",
              content:
                "Your previous reply exposed a full or shortened internal identifier. Rewrite the answer using only human-readable names, emails, Telegram usernames, project names, task titles, and issue identifiers. Do not mention ids, show identifier fragments, or ask the user to choose an id.",
            });
            continue;
          }

          return {
            model,
            normalizedIntent: {
              kind: "openrouter_chat_completion",
              source: "telegram",
            },
            finalResponse,
            status: "completed",
            tokenUsage,
            cost: null,
            error: null,
            toolCalls: allToolCalls,
          };
        }

        const dispatchedToolCalls = await this.dispatchToolCalls(
          parsedToolCalls.toolCalls,
          session,
          request.onProgress,
        );
        allToolCalls.push(...dispatchedToolCalls);
        const failedToolCall =
          dispatchedToolCalls.find((toolCall) => toolCall.status === "error") ?? null;

        if (failedToolCall !== null) {
          appendOpenRouterToolExchange(
            messages,
            content,
            parsedToolCalls.toolCalls,
            dispatchedToolCalls,
          );
          const canRecoverFromMissingProject = shouldRetryProjectResolution(
            failedToolCall,
            allToolCalls,
            mutationToolNames,
          );
          if (canRecoverFromMissingProject) {
            messages.push({
              role: "system",
              content:
                "The supplied project id was not found. Reconsider the available tools. project_list can return exact project ids for the requested operation.",
            });
            continue;
          }
          return {
            model,
            normalizedIntent: {
              kind: "openrouter_chat_completion",
              source: "telegram",
            },
            finalResponse: `Operation failed: ${failedToolCall.error ?? "unknown tool error"}`,
            status: "failed",
            tokenUsage,
            cost: null,
            error: failedToolCall.error,
            toolCalls: allToolCalls,
          };
        }

        const selectionResponse = formatSelectionResponse(dispatchedToolCalls);
        if (selectionResponse !== null) {
          return {
            model,
            normalizedIntent: {
              kind: "task_skill_selection",
              source: "telegram",
            },
            finalResponse: selectionResponse,
            status: "completed",
            tokenUsage,
            cost: null,
            error: null,
            toolCalls: allToolCalls,
          };
        }

        appendOpenRouterToolExchange(
          messages,
          content,
          parsedToolCalls.toolCalls,
          dispatchedToolCalls,
        );
      }

      return buildRuntimeFailure(
        model,
        `Agent exceeded ${maxOpenRouterToolRounds} tool rounds.`,
        allToolCalls,
      );
    } catch (error: unknown) {
      return buildFailedRuntimeResult(model, readRuntimeErrorMessage(error));
    } finally {
      await session?.close();
    }
  }

  private async dispatchToolCalls(
    toolCalls: AgentToolOperationCall[],
    session: AgentMcpSession,
    onProgress?: AgentRuntimeProgressReporter,
  ): Promise<AgentRuntimeToolCall[]> {
    const dispatchedToolCalls: AgentRuntimeToolCall[] = [];

    for (const toolCall of toolCalls) {
      const label = describeToolCall(toolCall);
      onProgress?.({ id: toolCall.callId, label, state: "running" });
      const result = await this.dispatchToolCall(toolCall, session);
      dispatchedToolCalls.push(result);
      onProgress?.({
        id: toolCall.callId,
        label: result.status === "success" ? `${label} — готово` : `${label} — ошибка`,
        state: result.status === "success" ? "complete" : "error",
      });
    }

    return dispatchedToolCalls;
  }

  private async dispatchToolCall(
    toolCall: AgentToolOperationCall,
    session: AgentMcpSession,
  ): Promise<AgentRuntimeToolCall> {
    try {
      return await session.call(toolCall);
    } catch (error: unknown) {
      return {
        toolName: toolCall.toolName,
        arguments: toolCall.arguments,
        result: null,
        status: "error",
        error: readRuntimeErrorMessage(error),
        completedAt: new Date(),
      };
    }
  }
}

export function describeToolCall(call: AgentToolOperationCall): string {
  const title = readToolArgumentLabel(call.arguments, "title");
  const name = readToolArgumentLabel(call.arguments, "name");
  if (call.toolName === "project_list") return "Получаю список проектов";
  if (call.toolName === "project_get") return "Получаю проект";
  if (call.toolName === "member_list") return "Получаю участников workspace";
  if (call.toolName === "task_list") return "Получаю задачи проекта";
  if (call.toolName === "status_list") return "Получаю статусы проекта";
  if (call.toolName === "telegram_history_read") return "Читаю историю Telegram-чата";
  if (["task_skill_create", "task_skill.create"].includes(call.toolName)) {
    return `Создаю шаблон${name === null ? "" : ` «${name}»`}`;
  }
  if (["project_create", "project.create"].includes(call.toolName)) {
    return `Создаю проект${title === null ? "" : ` «${title}»`}`;
  }
  if (["task_create", "task.create", "tasks.create"].includes(call.toolName)) {
    return `Создаю задачу${title === null ? "" : ` «${title}»`}`;
  }
  if (["task_add_subtasks", "task.add_subtasks"].includes(call.toolName)) {
    return "Добавляю подзадачи";
  }
  if (call.toolName === "task_lookup") return "Ищу задачу";
  if (["task_move", "task.move"].includes(call.toolName)) return "Перемещаю задачу";
  if (["task_update", "task.update"].includes(call.toolName)) return "Обновляю задачу";
  if (["task_set_status", "task.set_status"].includes(call.toolName)) {
    return "Меняю статус задачи";
  }
  if (["task_set_assignee", "task.set_assignee"].includes(call.toolName)) {
    return "Назначаю исполнителя";
  }
  if (["task_set_due_date", "task.set_due_date"].includes(call.toolName)) {
    return "Обновляю срок задачи";
  }
  if (["task_add_link_attachment", "task.add_link_attachment"].includes(call.toolName)) {
    return "Прикрепляю ссылку";
  }
  if (call.toolName.endsWith("_search")) return "Ищу во внешнем сервисе";
  if (call.toolName.endsWith("_get")) return "Получаю данные из внешнего сервиса";
  return "Выполняю действие";
}

function readToolArgumentLabel(
  argumentsValue: Record<string, unknown>,
  key: string,
): string | null {
  const value = argumentsValue[key];
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function normalizeChatTitle(value: string): string | null {
  const firstLine = value.split(/\r?\n/u)[0] ?? "";
  const topic = firstLine
    .replace(/^(?:название чата|chat title|проект|project)\s*:\s*/iu, "")
    .split(/\s+(?:шаблон|template|задачи|tasks)\s*:/iu)[0];
  const normalized = (topic ?? "")
    .replace(/^[\s"'«“]+|[\s"'»”.,!?;:]+$/gu, "")
    .replace(/\s+/gu, " ")
    .trim();
  if (normalized.length === 0) return null;
  const concise = normalized.split(" ").slice(0, 7).join(" ");
  return concise.length <= 80 ? concise : concise.slice(0, 80).trimEnd();
}

function formatSuccessfulToolResponse(
  toolCalls: AgentRuntimeToolCall[],
  webAppUrl: string | null,
): string | null {
  const successful = toolCalls.filter((toolCall) => toolCall.status === "success");

  if (successful.length === 0) {
    return null;
  }

  const projectCalls = successful.filter((toolCall) =>
    ["project_create", "project.create"].includes(toolCall.toolName),
  );
  const taskCreateCalls = successful.filter((toolCall) =>
    ["task_create", "task.create", "tasks.create"].includes(toolCall.toolName),
  );
  const taskSkillCalls = successful.filter((toolCall) =>
    ["task_skill_create", "task_skill.create"].includes(toolCall.toolName),
  );
  const artifactSections: string[] = [];
  const summarizedTaskSkillIds = new Set<string>();
  const taskSkillNames = new Map(
    taskSkillCalls.flatMap((toolCall) => {
      const id = readResultString(toolCall.result, "id");
      const name = readResultString(toolCall.result, "name");
      return id === null || name === null ? [] : [[id, name] as const];
    }),
  );

  for (const projectCall of projectCalls) {
    const taskSkillId = readResultString(projectCall.result, "taskSkillId");
    artifactSections.push(
      formatProjectArtifact(
        projectCall.result,
        taskSkillId === null ? null : (taskSkillNames.get(taskSkillId) ?? null),
        webAppUrl,
      ),
    );
    if (taskSkillId !== null) summarizedTaskSkillIds.add(taskSkillId);
  }

  for (const taskSkillCall of taskSkillCalls) {
    const id = readResultString(taskSkillCall.result, "id");
    if (id === null || !summarizedTaskSkillIds.has(id)) {
      artifactSections.push(formatTaskSkillArtifact(taskSkillCall.result, webAppUrl));
    }
  }

  for (const taskCall of taskCreateCalls) {
    artifactSections.push(formatTaskArtifact(taskCall.result, taskCall.arguments, webAppUrl));
  }

  const parts = artifactSections.length === 0 ? [] : ["## Готово", ...artifactSections];
  const summarizedTaskUpdates = new Set<string>();

  for (const toolCall of successful) {
    const kind = readResultString(toolCall.result, "kind");
    if (kind === "task_updated") {
      const taskId =
        readResultString(toolCall.result, "taskId") ?? readResultString(toolCall.result, "id");
      const updateKey = taskId ?? `call-${summarizedTaskUpdates.size}`;
      if (!summarizedTaskUpdates.has(updateKey)) {
        summarizedTaskUpdates.add(updateKey);
        parts.push("Задача обновлена.");
      }
    }
    if (kind === "task_status_updated") {
      const statusName = readResultString(toolCall.result, "statusName");
      parts.push(
        statusName === null ? "Статус задачи удалён." : `Статус задачи: **${statusName}**.`,
      );
    }
    if (kind === "task_assignee_updated") {
      const assigneeName = readResultString(toolCall.result, "assigneeName");
      parts.push(assigneeName === null ? "Исполнитель снят." : `Исполнитель: **${assigneeName}**.`);
    }
    if (kind === "task_due_date_updated") parts.push("Срок задачи обновлён.");
    if (kind === "task_link_attachment_added") parts.push("Ссылка прикреплена к задаче.");
  }

  return parts.length === 0 ? null : parts.join("\n\n");
}

function formatProjectArtifact(
  result: Record<string, unknown> | null,
  taskSkillName: string | null,
  webAppUrl: string | null,
): string {
  const id = readResultString(result, "id") ?? readResultString(result, "projectId");
  const title = readResultString(result, "title") ?? "Новый проект";
  const workspaceSlug = readResultString(result, "workspaceSlug");
  const projectSlug = readResultString(result, "slug");
  const projectHref =
    workspaceSlug !== null && projectSlug !== null
      ? `/w/${pathSegment(workspaceSlug)}/project/${pathSegment(projectSlug)}`
      : id === null
        ? null
        : `/projects/${pathSegment(id)}`;
  const projectLabel = markdownLink(title, webAppHref(webAppUrl, projectHref));
  const taskCount = readResultNumber(result, "createdTaskCount") ?? 0;
  const subtaskCount = readResultNumber(result, "createdSubtaskCount") ?? 0;
  const taskSkillId = readResultString(result, "taskSkillId");
  const projectKey = readResultString(result, "key");
  const tasks = readResultRecords(result, "tasks");
  const lines = [`### 📁 ${projectLabel}`];

  if (taskCount > 0) {
    lines.push(
      `Создано **${taskCount} ${pluralize(taskCount, "задача", "задачи", "задач")}**${subtaskCount > 0 ? ` и **${subtaskCount} ${pluralize(subtaskCount, "подзадача", "подзадачи", "подзадач")}**` : ""}.`,
    );
  } else {
    lines.push("Проект создан.");
  }
  if (taskSkillId !== null) {
    lines.push(
      `**Шаблон:** ${markdownLink(
        taskSkillName ?? "Открыть шаблон",
        webAppHref(webAppUrl, `/templates?skill=${queryValue(taskSkillId)}`),
      )}`,
    );
  }
  if (tasks.length > 0) {
    lines.push("#### Задачи");
    for (const task of tasks) {
      lines.push(...formatTaskTree(task, projectKey, workspaceSlug, webAppUrl));
    }
  }
  return lines.join("\n");
}

function formatTaskSkillArtifact(
  result: Record<string, unknown> | null,
  webAppUrl: string | null,
): string {
  const id = readResultString(result, "id");
  const name = readResultString(result, "name") ?? "Новый шаблон";
  const subtaskCount = readResultNumber(result, "subtaskCount") ?? 0;
  const lines = [
    `### 🧩 ${markdownLink(name, webAppHref(webAppUrl, id === null ? "/templates" : `/templates?skill=${queryValue(id)}`))}`,
    `Шаблон создан${subtaskCount > 0 ? `: **${subtaskCount} ${pluralize(subtaskCount, "подзадача", "подзадачи", "подзадач")}**` : ""}.`,
  ];
  const subtasks = readResultRecords(result, "subtasks");
  if (subtasks.length > 0) {
    lines.push(
      ...subtasks.map(
        (subtask) => `- ${escapeMarkdown(readRecordString(subtask, "title") ?? "Подзадача")}`,
      ),
    );
  }
  return lines.join("\n");
}

function formatTaskArtifact(
  result: Record<string, unknown> | null,
  argumentsValue: Record<string, unknown>,
  webAppUrl: string | null,
): string {
  const title =
    readResultString(result, "title") ??
    readToolArgumentLabel(argumentsValue, "title") ??
    "Новая задача";
  const projectId = readResultString(result, "projectId");
  const projectKey = readResultString(result, "projectKey");
  const workspaceSlug = readResultString(result, "workspaceSlug");
  const number = readResultNumber(result, "number");
  const href =
    taskHref(projectKey, number, title, workspaceSlug, webAppUrl) ??
    webAppHref(webAppUrl, projectId === null ? null : `/projects/${pathSegment(projectId)}`);
  const subtasks = readResultRecords(result, "subtasks");
  const lines = [
    `### ✅ ${markdownLink(taskLabel(projectKey, number, title), href)}`,
    "Задача создана.",
  ];
  if (subtasks.length > 0) {
    lines.push("#### Подзадачи");
    for (const subtask of subtasks) {
      const subtaskTitle = readRecordString(subtask, "title") ?? "Подзадача";
      const subtaskNumber = readRecordNumber(subtask, "number");
      lines.push(
        `- ${markdownLink(
          taskLabel(projectKey, subtaskNumber, subtaskTitle),
          taskHref(projectKey, subtaskNumber, subtaskTitle, workspaceSlug, webAppUrl),
        )}`,
      );
    }
  }
  return lines.join("\n");
}

function formatTaskTree(
  task: Record<string, unknown>,
  projectKey: string | null,
  workspaceSlug: string | null,
  webAppUrl: string | null,
): string[] {
  const title = readRecordString(task, "title") ?? "Задача";
  const number = readRecordNumber(task, "number");
  const subtasks = readRecordArray(task, "subtasks").filter(isRecord);
  const suffix =
    subtasks.length === 0
      ? ""
      : ` — ${subtasks.length} ${pluralize(subtasks.length, "подзадача", "подзадачи", "подзадач")}`;
  const lines = [
    `- ${markdownLink(
      taskLabel(projectKey, number, title),
      taskHref(projectKey, number, title, workspaceSlug, webAppUrl),
    )}${suffix}`,
  ];
  for (const subtask of subtasks) {
    const subtaskTitle = readRecordString(subtask, "title") ?? "Подзадача";
    const subtaskNumber = readRecordNumber(subtask, "number");
    lines.push(
      `  - ${markdownLink(
        taskLabel(projectKey, subtaskNumber, subtaskTitle),
        taskHref(projectKey, subtaskNumber, subtaskTitle, workspaceSlug, webAppUrl),
      )}`,
    );
  }
  return lines;
}

function taskHref(
  projectKey: string | null,
  number: number | null,
  title: string,
  workspaceSlug: string | null,
  webAppUrl: string | null,
): string | null {
  if (projectKey === null || number === null) return null;
  const identifier = pathSegment(`${projectKey}-${number}`);
  const titleSlug = pathSegment(issueTitleSlug(title));
  const href =
    workspaceSlug === null
      ? `/issue/${identifier}/${titleSlug}`
      : `/w/${pathSegment(workspaceSlug)}/issue/${identifier}/${titleSlug}`;
  return webAppHref(webAppUrl, href);
}

function taskLabel(projectKey: string | null, number: number | null, title: string): string {
  return projectKey === null || number === null ? title : `${projectKey}-${number} — ${title}`;
}

function issueTitleSlug(title: string): string {
  const slug = title
    .normalize("NFKC")
    .toLocaleLowerCase("ru")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/gu, "")
    .slice(0, 80);
  return slug.length === 0 ? "issue" : slug;
}

function webAppHref(webAppUrl: string | null, href: string | null): string | null {
  if (href === null || webAppUrl === null) return href;
  return `${webAppUrl.replace(/\/$/u, "")}${href}`;
}

function markdownLink(label: string, href: string | null): string {
  const escaped = escapeMarkdown(label);
  return href === null ? escaped : `[${escaped}](${href})`;
}

function escapeMarkdown(value: string): string {
  return value.replace(/[\\[\]]/gu, "\\$&");
}

function pathSegment(value: string): string {
  return encodeURIComponent(value);
}

function queryValue(value: string): string {
  return encodeURIComponent(value);
}

function pluralize(count: number, one: string, few: string, many: string): string {
  const lastTwo = count % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return many;
  const last = count % 10;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

function formatSelectionResponse(toolCalls: AgentRuntimeToolCall[]): string | null {
  const selectionCall = toolCalls.find(
    (toolCall) =>
      toolCall.status === "success" &&
      readResultString(toolCall.result, "kind") === "task_skill_selection_required",
  );
  if (selectionCall?.result !== null && selectionCall?.result !== undefined) {
    const candidates = selectionCall.result["candidates"];
    if (Array.isArray(candidates) && candidates.length >= 2) {
      const choices = candidates.flatMap((candidate, index) => {
        if (!isRecord(candidate)) return [];
        const name = readRecordString(candidate, "name");
        if (name === null) return [];
        return [`${index + 1}. ${name}`];
      });
      if (choices.length >= 2) {
        const title = readResultString(selectionCall.result, "title");
        return `Для задачи${title === null ? "" : ` "${title}"`} подходят несколько шаблонов:\n${choices.join("\n")}\nКакой использовать?`;
      }
    }
  }

  const assigneeSelection = toolCalls.find(
    (toolCall) =>
      toolCall.status === "success" &&
      readResultString(toolCall.result, "kind") === "assignee_selection_required",
  );
  const assigneeChoices = formatNamedSelectionChoices(
    assigneeSelection?.result,
    "displayName",
    "email",
  );
  if (assigneeChoices.length >= 2) {
    return `Нашлось несколько подходящих исполнителей:\n${assigneeChoices.join("\n")}\nКого назначить?`;
  }

  const statusSelection = toolCalls.find(
    (toolCall) =>
      toolCall.status === "success" &&
      readResultString(toolCall.result, "kind") === "status_selection_required",
  );
  const statusChoices = formatNamedSelectionChoices(statusSelection?.result, "name", "color");
  if (statusChoices.length >= 2) {
    return `Нашлось несколько подходящих статусов:\n${statusChoices.join("\n")}\nКакой выбрать?`;
  }

  return null;
}

function formatNamedSelectionChoices(
  result: Record<string, unknown> | null | undefined,
  labelKey: string,
  detailKey: string,
): string[] {
  if (result === null || result === undefined) return [];
  const candidates = result["candidates"];
  if (!Array.isArray(candidates)) return [];
  return candidates.flatMap((candidate, index) => {
    if (!isRecord(candidate)) return [];
    const label = readRecordString(candidate, labelKey);
    const detail = readRecordString(candidate, detailKey);
    if (label === null) return [];
    return [`${index + 1}. ${label}${detail === null ? "" : ` — ${detail}`}`];
  });
}

function readResultString(result: Record<string, unknown> | null, key: string): string | null {
  if (result === null) {
    return null;
  }

  const value = result[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

function readResultNumber(result: Record<string, unknown> | null, key: string): number | null {
  if (result === null) {
    return null;
  }

  const value = result[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function readResultRecords(
  result: Record<string, unknown> | null,
  key: string,
): Record<string, unknown>[] {
  if (result === null) return [];
  return readRecordArray(result, key).filter(isRecord);
}

function readRecordArray(result: Record<string, unknown>, key: string): unknown[] {
  const value = result[key];
  return Array.isArray(value) ? value : [];
}

function readRecordString(result: Record<string, unknown>, key: string): string | null {
  const value = result[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

function readRecordNumber(result: Record<string, unknown>, key: string): number | null {
  const value = result[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function toOpenRouterConversationToolCall(
  toolCall: AgentToolOperationCall,
): OpenRouterConversationToolCall {
  return {
    id: toolCall.callId,
    type: "function",
    function: {
      name: toolCall.toolName,
      arguments: JSON.stringify(toolCall.arguments),
    },
  };
}

function formatTelegramHistoryAccessResponse(toolCalls: AgentRuntimeToolCall[]): string | null {
  const disabledCall = toolCalls.find(
    (toolCall) =>
      toolCall.status === "success" &&
      readResultString(toolCall.result, "kind") === "telegram_chat_history_unavailable" &&
      readResultString(toolCall.result, "reason") === "history_access_disabled",
  );
  if (disabledCall === undefined) return null;
  return "Чтобы я мог прочитать предыдущие сообщения, открой настройки этого Telegram-чата в tAsk и включи «Доступ к истории переписки». После включения я начну сохранять новые текстовые сообщения; сообщения, отправленные раньше, будут недоступны.";
}

function hasMutationToolCall(
  toolCalls: AgentRuntimeToolCall[],
  mutationToolNames: ReadonlySet<string>,
): boolean {
  return toolCalls.some((toolCall) => mutationToolNames.has(toolCall.toolName));
}

function shouldRetryProjectResolution(
  failedToolCall: AgentRuntimeToolCall,
  allToolCalls: AgentRuntimeToolCall[],
  mutationToolNames: ReadonlySet<string>,
): boolean {
  return (
    failedToolCall.error === "Project was not found." &&
    !hasMutationToolCall(allToolCalls, mutationToolNames)
  );
}

function appendOpenRouterToolExchange(
  messages: OpenRouterConversationMessage[],
  content: string | null,
  requestedToolCalls: AgentToolOperationCall[],
  dispatchedToolCalls: AgentRuntimeToolCall[],
): void {
  messages.push({
    role: "assistant",
    content,
    tool_calls: requestedToolCalls.map(toOpenRouterConversationToolCall),
  });
  for (let index = 0; index < requestedToolCalls.length; index += 1) {
    const requestedToolCall = requestedToolCalls[index];
    const dispatchedToolCall = dispatchedToolCalls[index];
    if (requestedToolCall === undefined || dispatchedToolCall === undefined) {
      continue;
    }
    messages.push({
      role: "tool",
      tool_call_id: requestedToolCall.callId,
      content: JSON.stringify({
        error: dispatchedToolCall.error,
        result: dispatchedToolCall.result,
        status: dispatchedToolCall.status,
      }),
    });
  }
}

async function defaultOpenRouterFetch(
  url: string,
  init: OpenRouterFetchInit,
): Promise<OpenRouterFetchResponse> {
  return fetch(url, init);
}

function buildFailedRuntimeResult(model: string, error: string): AgentRuntimeResult {
  return {
    model,
    normalizedIntent: {
      kind: "openrouter_chat_completion",
      source: "telegram",
    },
    finalResponse: "Agent execution failed before producing a response.",
    status: "failed",
    tokenUsage: null,
    cost: null,
    error,
    toolCalls: [],
  };
}

function buildRuntimeFailure(
  model: string,
  error: string,
  toolCalls: AgentRuntimeToolCall[],
): AgentRuntimeResult {
  return {
    ...buildFailedRuntimeResult(model, error),
    toolCalls,
  };
}

function readOpenRouterAssistantMessage(value: unknown): OpenRouterMessage | null {
  if (!isRecord(value)) {
    return null;
  }

  if (!isOpenRouterCompletionResponse(value)) {
    return null;
  }

  const choices = value.choices;

  if (!Array.isArray(choices) || choices.length === 0) {
    return null;
  }

  const [firstChoice] = choices;

  if (!isOpenRouterChoice(firstChoice) || !isOpenRouterMessage(firstChoice.message)) {
    return null;
  }

  return firstChoice.message;
}

function readOpenRouterAssistantContent(message: OpenRouterMessage): string | null {
  const content = message.content;

  return typeof content === "string" && content.trim().length > 0 ? content : null;
}

function readOpenRouterToolCalls(message: OpenRouterMessage): ReadOpenRouterToolCallsResult {
  const toolCalls = message.tool_calls;

  if (toolCalls === undefined) {
    return { status: "success", toolCalls: [] };
  }

  if (!Array.isArray(toolCalls)) {
    return {
      status: "error",
      error: "OpenRouter assistant tool_calls must be an array.",
    };
  }

  const parsedToolCalls: AgentToolOperationCall[] = [];

  for (const toolCall of toolCalls) {
    const parsedToolCall = readOpenRouterToolCall(toolCall);

    if (parsedToolCall.status === "error") {
      return parsedToolCall;
    }

    parsedToolCalls.push(parsedToolCall.toolCall);
  }

  return { status: "success", toolCalls: parsedToolCalls };
}

function readOpenRouterToolCall(value: unknown): ReadOpenRouterToolCallResult {
  if (!isOpenRouterToolCall(value) || !isOpenRouterFunctionToolCall(value.function)) {
    return {
      status: "error",
      error: "OpenRouter assistant tool call must include a function name and arguments.",
    };
  }

  const toolName = value.function.name;
  const callId = value.id;

  if (typeof callId !== "string" || callId.trim().length === 0) {
    return {
      status: "error",
      error: "OpenRouter assistant tool call must include a non-empty id.",
    };
  }

  if (typeof toolName !== "string" || toolName.trim().length === 0) {
    return {
      status: "error",
      error: "OpenRouter assistant tool call function name must be a non-empty string.",
    };
  }

  const argumentsJson = value.function.arguments;

  if (typeof argumentsJson !== "string") {
    return {
      status: "error",
      error: "OpenRouter assistant tool call function arguments must be a JSON object string.",
    };
  }

  const parsedArguments = parseToolCallArguments(argumentsJson);

  if (parsedArguments.status === "error") {
    return parsedArguments;
  }

  return {
    status: "success",
    toolCall: {
      callId,
      toolName,
      arguments: parsedArguments.arguments,
    },
  };
}

function parseToolCallArguments(value: string): ParseToolCallArgumentsResult {
  try {
    const parsedValue: unknown = JSON.parse(value);

    if (!isRecord(parsedValue)) {
      return {
        status: "error",
        error: "OpenRouter assistant tool call function arguments must parse to an object.",
      };
    }

    return {
      status: "success",
      arguments: parsedValue,
    };
  } catch {
    return {
      status: "error",
      error: "OpenRouter assistant tool call function arguments must be valid JSON.",
    };
  }
}

function readOpenRouterUsage(value: unknown): Record<string, unknown> | null {
  if (!isOpenRouterCompletionResponse(value) || !isRecord(value.usage)) {
    return null;
  }

  return value.usage;
}

async function readOpenRouterError(response: OpenRouterFetchResponse): Promise<string> {
  try {
    const body = await response.json();
    const message = readOpenRouterErrorMessage(body);

    if (message !== null) {
      return message;
    }
  } catch {
    return response.text();
  }

  return response.text();
}

function readOpenRouterErrorMessage(value: unknown): string | null {
  if (!isOpenRouterErrorResponse(value) || !isOpenRouterError(value.error)) {
    return null;
  }

  const message = value.error.message;

  return typeof message === "string" && message.trim().length > 0 ? message : null;
}

function readRuntimeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "OpenRouter runtime failed.";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

type OpenRouterCompletionResponse = {
  choices?: unknown;
  usage?: unknown;
};

type OpenRouterChoice = {
  message?: unknown;
};

type OpenRouterMessage = {
  content?: unknown;
  tool_calls?: unknown;
};

type OpenRouterConversationToolCall = {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
};

type OpenRouterConversationMessage =
  | { role: "system" | "user"; content: string }
  | {
      role: "assistant";
      content: string | null;
      tool_calls?: OpenRouterConversationToolCall[];
    }
  | { role: "tool"; tool_call_id: string; content: string };

type OpenRouterErrorResponse = {
  error?: unknown;
};

type OpenRouterError = {
  message?: unknown;
};

type OpenRouterToolCall = {
  id?: unknown;
  function?: unknown;
};

type OpenRouterFunctionToolCall = {
  name?: unknown;
  arguments?: unknown;
};

type ReadOpenRouterToolCallsResult =
  | {
      status: "success";
      toolCalls: AgentToolOperationCall[];
    }
  | {
      status: "error";
      error: string;
    };

type ReadOpenRouterToolCallResult =
  | {
      status: "success";
      toolCall: AgentToolOperationCall;
    }
  | {
      status: "error";
      error: string;
    };

type ParseToolCallArgumentsResult =
  | {
      status: "success";
      arguments: Record<string, unknown>;
    }
  | {
      status: "error";
      error: string;
    };

function isOpenRouterCompletionResponse(value: unknown): value is OpenRouterCompletionResponse {
  return isRecord(value);
}

function isOpenRouterChoice(value: unknown): value is OpenRouterChoice {
  return isRecord(value);
}

function isOpenRouterMessage(value: unknown): value is OpenRouterMessage {
  return isRecord(value);
}

function isOpenRouterErrorResponse(value: unknown): value is OpenRouterErrorResponse {
  return isRecord(value);
}

function isOpenRouterError(value: unknown): value is OpenRouterError {
  return isRecord(value);
}

function isOpenRouterToolCall(value: unknown): value is OpenRouterToolCall {
  return isRecord(value);
}

function isOpenRouterFunctionToolCall(value: unknown): value is OpenRouterFunctionToolCall {
  return isRecord(value);
}
