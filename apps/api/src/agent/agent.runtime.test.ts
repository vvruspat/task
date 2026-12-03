import assert from "node:assert/strict";
import test from "node:test";
import type { IntegrationAgentToolDefinition } from "@task/integration-sdk";
import { z } from "zod/v4";
import {
  type AgentRuntimeProgressEvent,
  type AgentRuntimeToolCall,
  OpenRouterAgentRuntime,
  type OpenRouterFetch,
  type OpenRouterFetchInit,
  type OpenRouterFetchResponse,
  openRouterChatCompletionsEndpoint,
} from "./agent.runtime.js";
import type {
  AgentToolOperationCall,
  AgentToolOperationDispatcher,
} from "./agent-tool-dispatcher.js";

const request = {
  input: {
    telegramId: "123456789",
    telegramChatId: "-100987654321",
    sourceMessageId: "42",
    inputText: "@task summarize today",
    attachments: [],
  },
  context: {
    workspaceId: "22222222-2222-4222-8222-222222222222",
    userId: "33333333-3333-4333-8333-333333333333",
  },
};

const config = {
  apiKey: "openrouter-secret",
  appTitle: "tAsk",
  fallbackModel: null,
  model: "openai/gpt-4.1-mini",
  siteUrl: null,
};

test("OpenRouterAgentRuntime sends chat completions and maps assistant content", async () => {
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(200, {
      choices: [{ message: { content: "Today's summary is ready." } }],
      usage: {
        completion_tokens: 5,
        prompt_tokens: 10,
        total_tokens: 15,
      },
    }),
  );
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch);

  assert.deepEqual(await runtime.handleTelegramRequest(request), {
    model: "openai/gpt-4.1-mini",
    normalizedIntent: {
      kind: "openrouter_chat_completion",
      source: "telegram",
    },
    finalResponse: "Today's summary is ready.",
    status: "completed",
    tokenUsage: {
      completion_tokens: 5,
      prompt_tokens: 10,
      total_tokens: 15,
    },
    cost: null,
    error: null,
    toolCalls: [],
  });

  const call = getOnlyCall(fetcher);
  assert.equal(call.url, openRouterChatCompletionsEndpoint);
  assert.equal(call.init.method, "POST");
  assert.equal(call.init.headers.Authorization, "Bearer openrouter-secret");
  assert.equal(call.init.headers["Content-Type"], "application/json");
  assert.equal(call.init.headers["X-Title"], "tAsk");
  assert.equal(call.init.headers["HTTP-Referer"], undefined);
  const requestBody = parseRequestBody(call.init.body);
  assert.ok(isOpenRouterRequestBody(requestBody));
  assert.equal(requestBody.model, "openai/gpt-4.1-mini");
  assert.equal(requestBody.stream, false);
  assert.equal(requestBody.tool_choice, "auto");
  assert.match(JSON.stringify(requestBody.messages), /Use the provided tools/);
  assert.match(JSON.stringify(requestBody.messages), /@task summarize today/);
  assert.match(JSON.stringify(requestBody.tools), /project_list/);
  assert.match(JSON.stringify(requestBody.tools), /project_get/);
  assert.match(JSON.stringify(requestBody.tools), /project_create/);
  assert.match(JSON.stringify(requestBody.tools), /task_list/);
  assert.match(JSON.stringify(requestBody.tools), /member_list/);
  assert.match(JSON.stringify(requestBody.tools), /status_list/);
  assert.match(JSON.stringify(requestBody.tools), /telegram_history_read/);
  assert.match(
    JSON.stringify(requestBody.tools),
    /MUST call it before answering whenever the request cannot be answered from the current message alone/u,
  );
  assert.match(JSON.stringify(requestBody.tools), /semantically in every language/u);
  assert.match(
    JSON.stringify(requestBody.tools),
    /Never claim that chat history is empty or unavailable unless this tool returned that result/u,
  );
  assert.match(JSON.stringify(requestBody.tools), /task_skill_create/);
  assert.match(JSON.stringify(requestBody.tools), /task_create/);
  assert.match(JSON.stringify(requestBody.tools), /task_lookup/);
  assert.match(
    JSON.stringify(requestBody.tools),
    /"name":"task_update".*?"component".*?"labels".*?"metadata"/u,
  );
  assert.match(
    JSON.stringify(requestBody.tools),
    /"name":"task_move".*?"parentTaskId".*?"position"/u,
  );
  assert.match(JSON.stringify(requestBody.tools), /task_set_status/);
  assert.match(JSON.stringify(requestBody.tools), /task_set_assignee/);
  assert.match(JSON.stringify(requestBody.tools), /task_set_due_date/);
  assert.match(JSON.stringify(requestBody.tools), /task_add_link_attachment/);
  assert.match(JSON.stringify(requestBody.tools), /taskTypeHint/);
  assert.match(JSON.stringify(requestBody.tools), /independent root task/);
  assert.match(JSON.stringify(requestBody.messages), /named list or count of peer items/);
  assert.match(JSON.stringify(requestBody.messages), /new template and project items/);
  assert.match(JSON.stringify(requestBody.messages), /Do not invent subtasks/u);
  assert.match(JSON.stringify(requestBody.tools), /plain task without subtasks/u);
  assert.match(JSON.stringify(requestBody.messages), /map every task statusId/u);
  assert.match(JSON.stringify(requestBody.messages), /Доступ к истории переписки/u);
  assert.match(JSON.stringify(requestBody.messages), /Decide from meaning, not keywords/u);
  assert.match(
    JSON.stringify(requestBody.messages),
    /Never infer the history or claim that it is empty or unavailable without calling the tool/u,
  );
});

test("OpenRouterAgentRuntime asks to enable storage when Telegram history is disabled", async () => {
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-history",
                type: "function",
                function: { name: "telegram_history_read", arguments: "{}" },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, { choices: [{ message: { content: "I cannot see it." } }] }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("telegram_history_read", {
      kind: "telegram_chat_history_unavailable",
      reason: "history_access_disabled",
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: { ...request.input, inputText: "Что мы обсуждали выше?" },
    context: {
      ...request.context,
      telegramChatId: "-100987654321",
      telegramThreadId: "17",
      telegramMessageId: "42",
    },
  });

  const firstBody = parseRequestBody(fetcher.calls[0]?.init.body ?? "");
  assert.ok(isOpenRouterRequestBody(firstBody));
  assert.equal(firstBody.tool_choice, "auto");
  assert.match(result.finalResponse ?? "", /включи «Доступ к истории переписки»/u);
  assert.match(result.finalResponse ?? "", /новые текстовые сообщения/u);
});

test("OpenRouterAgentRuntime reads Telegram history for referential requests", async () => {
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-history",
                type: "function",
                function: { name: "telegram_history_read", arguments: "{}" },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, { choices: [{ message: { content: "Создам задачу для этой песни." } }] }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("telegram_history_read", {
      kind: "telegram_chat_history",
      count: 1,
      messages: [
        {
          telegramMessageId: "40",
          senderDisplayName: "Alexander",
          senderIsBot: false,
          text: "А что если сделать песню про железного голема?",
          sentAt: "2026-08-08T16:04:00.000Z",
        },
      ],
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: { ...request.input, inputText: "Можешь сделать таску для такой песни?" },
    context: {
      ...request.context,
      telegramChatId: "-100987654321",
      telegramThreadId: "17",
      telegramMessageId: "41",
    },
  });

  const firstBody = parseRequestBody(fetcher.calls[0]?.init.body ?? "");
  assert.ok(isOpenRouterRequestBody(firstBody));
  assert.equal(firstBody.tool_choice, "auto");
  assert.equal(result.finalResponse, "Создам задачу для этой песни.");
});

test("OpenRouterAgentRuntime preserves shared conversation roles and selected project context", async () => {
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(200, { choices: [{ message: { content: "Three tasks." } }] }),
  );
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch);

  await runtime.handleTelegramRequest({
    ...request,
    context: {
      ...request.context,
      projectId: "44444444-4444-4444-8444-444444444444",
    },
    conversation: [
      { role: "user", content: "List projects" },
      { role: "assistant", content: "Album" },
      { role: "user", content: "How many tasks does it have?" },
    ],
  });

  const body = parseRequestBody(getOnlyCall(fetcher).init.body);
  assert.ok(isOpenRouterRequestBody(body));
  assert.match(
    JSON.stringify(body.messages),
    /The selected project id is 44444444-4444-4444-8444-444444444444/u,
  );
  assert.match(
    JSON.stringify(body.messages),
    /List projects.*Album.*How many tasks does it have\?/u,
  );
});

test("OpenRouterAgentRuntime lets the model choose the project read tool", async () => {
  const projectId = "44444444-4444-4444-8444-444444444444";
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-project-list",
                type: "function",
                function: { name: "project_list", arguments: "{}" },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, { choices: [{ message: { content: "Two projects." } }] }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("project_list", {
      kind: "project_list",
      count: 2,
      projects: [{ id: projectId, title: "Album" }],
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: "What projects were created?",
    },
  });

  const firstBody = parseRequestBody(fetcher.calls[0]?.init.body ?? "");
  assert.ok(isOpenRouterRequestBody(firstBody));
  assert.equal(firstBody.tool_choice, "auto");
  assert.equal(result.finalResponse, "Two projects.");
  assert.deepEqual(
    dispatcher.calls.map((call) => call.toolName),
    ["project_list"],
  );
});

test("OpenRouterAgentRuntime lets the model choose task and status reads", async () => {
  const projectId = "44444444-4444-4444-8444-444444444444";
  const statusId = "55555555-5555-4555-8555-555555555555";
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-task-list",
                type: "function",
                function: { name: "task_list", arguments: "{}" },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-status-list",
                type: "function",
                function: { name: "status_list", arguments: "{}" },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        { message: { content: "| Задача | Статус |\n| --- | --- |\n| Песня | In progress |" } },
      ],
    }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("task_list", {
      kind: "task_list",
      projectId,
      count: 1,
      tasks: [{ id: "66666666-6666-4666-8666-666666666666", title: "Песня", statusId }],
    }),
    successfulToolCall("status_list", {
      kind: "status_list",
      projectId,
      count: 1,
      statuses: [{ id: statusId, name: "In progress", color: "#0EA5E9", isDone: false }],
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    context: { ...request.context, projectId },
    input: { ...request.input, inputText: "Сделай таблицу задач и статусов" },
  });

  assert.equal(result.status, "completed");
  assert.deepEqual(
    dispatcher.calls.map((call) => call.toolName),
    ["task_list", "status_list"],
  );
  const taskReadBody = parseRequestBody(fetcher.calls[0]?.init.body ?? "");
  const statusReadBody = parseRequestBody(fetcher.calls[1]?.init.body ?? "");
  assert.ok(isOpenRouterRequestBody(taskReadBody));
  assert.ok(isOpenRouterRequestBody(statusReadBody));
  assert.equal(taskReadBody.tool_choice, "auto");
  assert.equal(statusReadBody.tool_choice, "auto");
  assert.match(result.finalResponse ?? "", /In progress/u);
});

test("OpenRouterAgentRuntime lists all members and correlates a named assignee by user id", async () => {
  const projectId = "44444444-4444-4444-8444-444444444444";
  const targetUserId = "77777777-7777-4777-8777-777777777777";
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-member-list",
                type: "function",
                function: {
                  name: "member_list",
                  arguments: "{}",
                },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-project-list",
                type: "function",
                function: { name: "project_list", arguments: "{}" },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-task-list",
                type: "function",
                function: {
                  name: "task_list",
                  arguments: JSON.stringify({
                    assigneeUserId: targetUserId,
                    projectId,
                  }),
                },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: "ID пользователя: 77777777-...",
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: "На @chronolegion назначена задача «Запись вокала» (vladimir@example.com).",
          },
        },
      ],
    }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("member_list", {
      kind: "workspace_member_list",
      count: 2,
      members: [
        {
          userId: "66666666-6666-4666-8666-666666666666",
          displayName: "Alexander Kolesov",
          email: "alexander@example.com",
          telegramUsername: "alexander",
        },
        {
          userId: targetUserId,
          displayName: "Vladimir Osadchiy",
          email: "vladimir@example.com",
          telegramUsername: "chronolegion",
        },
      ],
    }),
    successfulToolCall("project_list", {
      kind: "project_list",
      count: 1,
      projects: [{ id: projectId, title: "Descent" }],
    }),
    successfulToolCall("task_list", {
      kind: "task_list",
      projectId,
      count: 1,
      tasks: [
        {
          number: 1,
          title: "Запись вокала",
          assigneeUserId: targetUserId,
          assignee: {
            displayName: "Vladimir Osadchiy",
            email: "vladimir@example.com",
            telegramUsername: "chronolegion",
          },
        },
      ],
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    context: { ...request.context, projectId: null },
    input: {
      ...request.input,
      inputText: "@t_ask_me_bot какие таски висят на пользователе chronolegion?",
    },
  });

  assert.equal(result.status, "completed");
  assert.deepEqual(
    dispatcher.calls.map((call) => call.toolName),
    ["member_list", "project_list", "task_list"],
  );
  const memberListBody = parseRequestBody(fetcher.calls[0]?.init.body ?? "");
  const projectListBody = parseRequestBody(fetcher.calls[1]?.init.body ?? "");
  const taskListBody = parseRequestBody(fetcher.calls[2]?.init.body ?? "");
  assert.ok(isOpenRouterRequestBody(memberListBody));
  assert.ok(isOpenRouterRequestBody(projectListBody));
  assert.ok(isOpenRouterRequestBody(taskListBody));
  assert.equal(memberListBody.tool_choice, "auto");
  assert.equal(projectListBody.tool_choice, "auto");
  assert.equal(taskListBody.tool_choice, "auto");
  assert.match(
    JSON.stringify(taskListBody.tools),
    /"name":"task_list".*"assigneeUserId".*"Exact internal userId selected from member_list/u,
  );
  assert.match(result.finalResponse ?? "", /@chronolegion/u);
  assert.match(result.finalResponse ?? "", /vladimir@example\.com/u);
  assert.doesNotMatch(result.finalResponse ?? "", /77777777|ID пользователя/u);
  assert.deepEqual(dispatcher.calls[2]?.arguments, {
    assigneeUserId: targetUserId,
    projectId,
  });
  assert.equal(fetcher.calls.length, 5);
});

test("OpenRouterAgentRuntime lets the model choose member_list in any user language", async () => {
  const memberUserId = "77777777-7777-4777-8777-777777777777";
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-member-list",
                type: "function",
                function: { name: "member_list", arguments: "{}" },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: "Vladimir Osadchiy — vladimir@example.com, @chronolegion",
          },
        },
      ],
    }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("member_list", {
      kind: "workspace_member_list",
      count: 1,
      members: [
        {
          userId: memberUserId,
          displayName: "Vladimir Osadchiy",
          email: "vladimir@example.com",
          telegramUsername: "chronolegion",
        },
      ],
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: "@t_ask_me_bot 列出工作区中的所有成员",
    },
  });

  assert.equal(result.status, "completed");
  assert.deepEqual(
    dispatcher.calls.map((call) => call.toolName),
    ["member_list"],
  );
  const memberListBody = parseRequestBody(fetcher.calls[0]?.init.body ?? "");
  assert.ok(isOpenRouterRequestBody(memberListBody));
  assert.equal(memberListBody.tool_choice, "auto");
  assert.match(
    JSON.stringify(memberListBody.tools),
    /"name":"member_list","description":"List every member.*Use this whenever the user asks about workspace members/u,
  );
  assert.match(result.finalResponse ?? "", /Vladimir Osadchiy/u);
  assert.match(result.finalResponse ?? "", /vladimir@example\.com/u);
  assert.doesNotMatch(result.finalResponse ?? "", /77777777|ID пользователя/u);
  assert.equal(fetcher.calls.length, 2);
});

test("OpenRouterAgentRuntime exposes connected workspace integration tools", async () => {
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(200, { choices: [{ message: { content: "Found the brief." } }] }),
  );
  const dispatcher = new RecordingAgentToolOperationDispatcher(
    [],
    [
      {
        description: "Search connected Google Drive files.",
        inputSchema: {
          additionalProperties: false,
          properties: { query: { minLength: 1, type: "string" } },
          required: ["query"],
          type: "object",
        },
        name: "gdrive_search",
        readOnly: true,
      },
    ],
  );
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest(request);

  assert.equal(result.status, "completed");
  assert.deepEqual(dispatcher.listContexts, [request.context]);
  const body = parseRequestBody(getOnlyCall(fetcher).init.body);
  assert.ok(isOpenRouterRequestBody(body));
  assert.match(JSON.stringify(body.tools), /gdrive_search/u);
  assert.match(JSON.stringify(body.tools), /Search connected Google Drive files/u);
});

test("OpenRouterAgentRuntime creates a template before a project that uses it", async () => {
  const taskSkillId = "77777777-7777-4777-8777-777777777777";
  const projectId = "44444444-4444-4444-8444-444444444444";
  const fetcher = new RecordingOpenRouterFetch([
    toolResponse("call-template", "task_skill_create", {
      name: "Песня",
      aliases: ["трек"],
      subtasks: [{ title: "Аранжировка" }, { title: "Запись" }, { title: "Сведение" }],
    }),
    toolResponse("call-project", "project_create", {
      title: "Запись нового альбома",
      taskSkillId,
      tasks: [1, 2, 3, 4].map((number) => ({ title: `Песня ${number}` })),
    }),
    jsonResponse(200, { choices: [{ message: { content: "Готово." } }] }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("task_skill_create", {
      kind: "task_skill_created",
      id: taskSkillId,
      name: "Песня",
      subtaskCount: 3,
      subtasks: [{ title: "Аранжировка" }, { title: "Запись" }, { title: "Сведение" }],
    }),
    successfulToolCall("project_create", {
      kind: "project_with_tasks_created",
      id: projectId,
      key: "ALBUM",
      slug: "zapis-novogo-alboma",
      workspaceSlug: "t-ask-local",
      title: "Запись нового альбома",
      createdTaskCount: 4,
      createdSubtaskCount: 12,
      taskSkillId,
      tasks: [1, 2, 3, 4].map((number) => ({
        id: `task-${number}`,
        number: (number - 1) * 4 + 1,
        title: `Песня ${number}`,
        subtasks: ["Аранжировка", "Запись", "Сведение"].map((title, index) => ({
          id: `subtask-${number}-${index + 1}`,
          number: (number - 1) * 4 + index + 2,
          title,
        })),
      })),
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: 'создай проект "запись нового альбома", шаблон "песня" и четыре задачи по нему',
    },
  });

  assert.equal(result.status, "completed");
  assert.equal(result.toolCalls.length, 2);
  assert.equal(dispatcher.calls[1]?.arguments["taskSkillId"], taskSkillId);
  assert.ok(result.finalResponse);
  const finalResponse = result.finalResponse;
  assert.match(finalResponse, /^## Готово/u);
  assert.match(
    finalResponse,
    /\[Запись нового альбома\]\(\/w\/t-ask-local\/project\/zapis-novogo-alboma\)/u,
  );
  assert.match(
    finalResponse,
    new RegExp(`\\[Песня\\]\\(/templates\\?skill=${taskSkillId}\\)`, "u"),
  );
  assert.ok(
    finalResponse.includes(
      `[ALBUM-1 — Песня 1](/w/t-ask-local/issue/ALBUM-1/${encodeURIComponent("песня-1")})`,
    ),
  );
  assert.ok(
    finalResponse.includes(
      `[ALBUM-2 — Аранжировка](/w/t-ask-local/issue/ALBUM-2/${encodeURIComponent("аранжировка")})`,
    ),
  );
  assert.doesNotMatch(finalResponse, /\bID:/u);
});

test("OpenRouterAgentRuntime generates a concise chat title", async () => {
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(200, { choices: [{ message: { content: "  План релиза альбома.  " } }] }),
  );
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch);

  assert.equal(
    await runtime.generateChatTitle("Помоги составить план релиза альбома"),
    "План релиза альбома",
  );
  const body = parseRequestBody(getOnlyCall(fetcher).init.body);
  assert.ok(isOpenRouterRequestBody(body));
  assert.equal(body.model, "openai/gpt-4.1-mini");
  assert.equal("tools" in body, false);
  assert.equal(body.max_tokens, 32);
});

test("OpenRouterAgentRuntime trims verbose model titles to one concise topic", async () => {
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(200, {
      choices: [
        {
          message: {
            content:
              "Проект: Запись нового альбома Шаблон: Песня — написать текст и сделать мастеринг",
          },
        },
      ],
    }),
  );
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch);

  assert.equal(await runtime.generateChatTitle("Создай новый альбом"), "Запись нового альбома");
});

test("OpenRouterAgentRuntime reports project batches without inventing a container task", async () => {
  const projectId = "44444444-4444-4444-8444-444444444444";
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-project-with-songs",
                type: "function",
                function: {
                  name: "project_create",
                  arguments: JSON.stringify({
                    title: "Album",
                    taskTypeHint: "песня",
                    tasks: [{ title: "Descent" }, { title: "Vessel" }],
                  }),
                },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, { choices: [{ message: { content: "Готово." } }] }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("project_create", {
      kind: "project_with_tasks_created",
      id: projectId,
      title: "Album",
      createdTaskCount: 2,
      createdSubtaskCount: 10,
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);
  const progress: AgentRuntimeProgressEvent[] = [];

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: "Создай проект Album с двумя песнями: Descent и Vessel",
    },
    onProgress: (event) => progress.push(event),
  });

  assert.equal(result.status, "completed");
  assert.equal(result.toolCalls.length, 1);
  assert.equal(
    result.finalResponse,
    `## Готово\n\n### 📁 [Album](/projects/${projectId})\nСоздано **2 задачи** и **10 подзадач**.`,
  );
  assert.deepEqual(progress, [
    { id: "thinking-1", label: "Анализирую запрос", state: "running" },
    { id: "thinking-1", label: "Запрос проанализирован", state: "complete" },
    {
      id: "call-project-with-songs",
      label: "Создаю проект «Album»",
      state: "running",
    },
    {
      id: "call-project-with-songs",
      label: "Создаю проект «Album» — готово",
      state: "complete",
    },
    { id: "thinking-2", label: "Планирую следующий шаг", state: "running" },
    { id: "thinking-2", label: "Следующий шаг определён", state: "complete" },
  ]);
});

test("OpenRouterAgentRuntime does not route mutation tools from language-specific tokens", async () => {
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(200, {
      choices: [{ message: { content: "Please provide the project details." } }],
      usage: { total_tokens: 10 },
    }),
  );
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: 'создай проект "Новый альбом"',
    },
  });

  assert.equal(result.status, "completed");
  assert.equal(result.error, null);
  assert.equal(result.finalResponse, "Please provide the project details.");
  assert.deepEqual(result.toolCalls, []);
  const requestBody = parseRequestBody(getOnlyCall(fetcher).init.body);
  assert.ok(isOpenRouterRequestBody(requestBody));
  assert.equal(requestBody.tool_choice, "auto");
});

test("OpenRouterAgentRuntime resolves an issue identifier before mutating the task", async () => {
  const projectId = "44444444-4444-4444-8444-444444444444";
  const taskId = "55555555-5555-4555-8555-555555555555";
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-lookup-task",
                type: "function",
                function: {
                  name: "task_lookup",
                  arguments: JSON.stringify({ reference: "ZNA-26" }),
                },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-update-task",
                type: "function",
                function: {
                  name: "task_update",
                  arguments: JSON.stringify({
                    projectId,
                    taskId,
                    description: "Описание песни",
                  }),
                },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, { choices: [{ message: { content: "Описание задачи обновлено." } }] }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("task_lookup", {
      kind: "task_found",
      id: taskId,
      taskId,
      projectId,
      number: 26,
      title: "Песня",
    }),
    successfulToolCall("task_update", {
      kind: "task_updated",
      id: taskId,
      taskId,
      projectId,
      number: 26,
      title: "Песня",
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: "добавь описание к ZNA-26",
    },
  });

  assert.equal(result.status, "completed");
  assert.deepEqual(
    dispatcher.calls.map((call) => call.toolName),
    ["task_lookup", "task_update"],
  );
  assert.deepEqual(dispatcher.calls[1]?.arguments, {
    projectId,
    taskId,
    description: "Описание песни",
  });
  assert.deepEqual(
    fetcher.calls.map((call) => {
      const body = parseRequestBody(call.init.body);
      assert.ok(isOpenRouterRequestBody(body));
      return body.tool_choice;
    }),
    ["auto", "auto", "auto"],
  );
});

test("OpenRouterAgentRuntime asks for clarification when a task title is ambiguous", async () => {
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-lookup-task",
                type: "function",
                function: {
                  name: "task_lookup",
                  arguments: JSON.stringify({ reference: "Записать гитары" }),
                },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: "Какую из двух задач «Записать гитары» вы имеете в виду?",
          },
        },
      ],
    }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("task_lookup", {
      kind: "task_candidates",
      reference: "Записать гитары",
      candidates: [
        { taskId: "task-1", projectId: "project-1", title: "Записать гитары" },
        { taskId: "task-2", projectId: "project-2", title: "Записать гитары" },
      ],
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: "обнови описание задачи Записать гитары",
    },
  });

  assert.equal(result.status, "completed");
  assert.equal(result.toolCalls.length, 1);
  assert.match(result.finalResponse ?? "", /Какую/u);
  assert.deepEqual(
    fetcher.calls.map((call) => {
      const body = parseRequestBody(call.init.body);
      assert.ok(isOpenRouterRequestBody(body));
      return body.tool_choice;
    }),
    ["auto", "auto"],
  );
});

test("OpenRouterAgentRuntime parses assistant tool calls and dispatches typed operations", async () => {
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: "Task created.",
            tool_calls: [
              {
                id: "call-create-task",
                type: "function",
                function: {
                  name: "tasks.create",
                  arguments: JSON.stringify({
                    workspaceId: "22222222-2222-4222-8222-222222222222",
                    projectId: "44444444-4444-4444-8444-444444444444",
                    title: "Follow up with Marina",
                  }),
                },
              },
            ],
          },
        },
      ],
      usage: {
        total_tokens: 24,
      },
    }),
    jsonResponse(200, {
      choices: [{ message: { content: "Task created." } }],
      usage: { total_tokens: 24 },
    }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    {
      toolName: "tasks.create",
      arguments: {
        workspaceId: "22222222-2222-4222-8222-222222222222",
        projectId: "44444444-4444-4444-8444-444444444444",
        title: "Follow up with Marina",
      },
      result: {
        taskId: "55555555-5555-4555-8555-555555555555",
        projectKey: "SMP",
        number: 42,
        title: "Follow up with Marina",
        workspaceSlug: "team",
      },
      status: "success",
      error: null,
      completedAt: new Date("2026-07-08T00:00:03.000Z"),
    },
  ]);
  const runtime = new OpenRouterAgentRuntime(
    config,
    fetcher.fetch,
    dispatcher,
    "https://task.example",
  );

  assert.deepEqual(await runtime.handleTelegramRequest(request), {
    model: "openai/gpt-4.1-mini",
    normalizedIntent: {
      kind: "openrouter_chat_completion",
      source: "telegram",
    },
    finalResponse:
      "## Готово\n\n### ✅ [SMP-42 — Follow up with Marina](https://task.example/w/team/issue/SMP-42/follow-up-with-marina)\nЗадача создана.",
    status: "completed",
    tokenUsage: {
      total_tokens: 24,
    },
    cost: null,
    error: null,
    toolCalls: [
      {
        toolName: "tasks.create",
        arguments: {
          workspaceId: "22222222-2222-4222-8222-222222222222",
          projectId: "44444444-4444-4444-8444-444444444444",
          title: "Follow up with Marina",
        },
        result: {
          taskId: "55555555-5555-4555-8555-555555555555",
          projectKey: "SMP",
          number: 42,
          title: "Follow up with Marina",
          workspaceSlug: "team",
        },
        status: "success",
        error: null,
        completedAt: new Date("2026-07-08T00:00:03.000Z"),
      },
    ],
  });
  assert.deepEqual(dispatcher.calls, [
    {
      callId: "call-create-task",
      toolName: "task_create",
      arguments: {
        projectId: "44444444-4444-4444-8444-444444444444",
        title: "Follow up with Marina",
      },
    },
  ]);
});

test("OpenRouterAgentRuntime asks the user to choose when several task templates match", async () => {
  const firstSkillId = "77777777-7777-4777-8777-777777777777";
  const secondSkillId = "88888888-8888-4888-8888-888888888888";
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-create-song",
                type: "function",
                function: {
                  name: "task_create",
                  arguments: JSON.stringify({
                    projectId: "44444444-4444-4444-8444-444444444444",
                    title: "хуе морхэ",
                  }),
                },
              },
            ],
          },
        },
      ],
      usage: { total_tokens: 18 },
    }),
  );
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("task_create", {
      kind: "task_skill_selection_required",
      projectId: "44444444-4444-4444-8444-444444444444",
      title: "хуе морхэ",
      candidates: [
        { id: firstSkillId, name: "Песня", description: "Базовый шаблон" },
        {
          id: secondSkillId,
          name: "Песня для релиза",
          description: "Расширенный шаблон",
        },
      ],
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: 'добавь задачу на песню "хуе морхэ"',
    },
  });

  assert.equal(result.status, "completed");
  assert.deepEqual(result.normalizedIntent, {
    kind: "task_skill_selection",
    source: "telegram",
  });
  assert.equal(
    result.finalResponse,
    'Для задачи "хуе морхэ" подходят несколько шаблонов:\n1. Песня\n2. Песня для релиза\nКакой использовать?',
  );
  assert.equal(fetcher.calls.length, 1);
  assert.equal(result.toolCalls.length, 1);
});

test("OpenRouterAgentRuntime continues through project, task, and subtask tool rounds", async () => {
  const projectId = "44444444-4444-4444-8444-444444444444";
  const taskId = "55555555-5555-4555-8555-555555555555";
  const fetcher = new RecordingOpenRouterFetch([
    toolResponse("call-project", "project_create", { title: "Isekai" }),
    toolResponse("call-task", "task_create", { projectId, title: "Song 1" }),
    toolResponse("call-subtasks", "task_add_subtasks", {
      projectId,
      taskId,
      subtasks: [{ title: "Vocals" }, { title: "Mix" }],
    }),
    jsonResponse(200, {
      choices: [{ message: { content: "Everything is ready." } }],
    }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("project_create", { id: projectId, title: "Isekai" }),
    successfulToolCall("task_create", { id: taskId, title: "Song 1" }),
    successfulToolCall("task_add_subtasks", { createdCount: 2, taskId }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: "Создай проект, задачу и две сабтаски",
    },
  });

  assert.equal(result.status, "completed");
  assert.equal(result.toolCalls.length, 3);
  assert.equal(fetcher.calls.length, 4);
  assert.deepEqual(
    dispatcher.calls.map((call) => call.toolName),
    ["project_create", "task_create", "task_add_subtasks"],
  );
  assert.equal(
    result.finalResponse,
    `## Готово\n\n### 📁 [Isekai](/projects/${projectId})\nПроект создан.\n\n### ✅ Song 1\nЗадача создана.`,
  );
  const finalRequestBody = parseRequestBody(fetcher.calls[3]?.init.body ?? "{}");
  assert.match(JSON.stringify(finalRequestBody), /call-project/);
  assert.match(JSON.stringify(finalRequestBody), /call-task/);
  assert.match(JSON.stringify(finalRequestBody), /call-subtasks/);
});

test("OpenRouterAgentRuntime completes batches longer than eight tool rounds", async () => {
  const projectId = "44444444-4444-4444-8444-444444444444";
  const toolResponses = Array.from({ length: 9 }, (_, index) =>
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: `call-task-${index + 1}`,
                type: "function",
                function: {
                  name: "task_create",
                  arguments: JSON.stringify({
                    projectId,
                    title: `Track ${index + 1}`,
                  }),
                },
              },
            ],
          },
        },
      ],
    }),
  );
  const dispatcher = new RecordingAgentToolOperationDispatcher(
    Array.from({ length: 9 }, (_, index) =>
      successfulToolCall("task_create", {
        id: `task-${index + 1}`,
        title: `Track ${index + 1}`,
      }),
    ),
  );
  const fetcher = new RecordingOpenRouterFetch([
    ...toolResponses,
    jsonResponse(200, {
      choices: [{ message: { content: "All tracks are ready." } }],
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: "Создай девять задач для альбома",
    },
  });

  assert.equal(result.status, "completed");
  assert.equal(result.error, null);
  assert.equal(result.toolCalls.length, 9);
  assert.equal(fetcher.calls.length, 10);
});

test("OpenRouterAgentRuntime logs dispatcher errors as failed tool calls", async () => {
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: "Could not create task.",
            tool_calls: [
              {
                id: "call-create-task",
                type: "function",
                function: {
                  name: "tasks.create",
                  arguments: JSON.stringify({
                    projectId: "44444444-4444-4444-8444-444444444444",
                    title: "Follow up",
                  }),
                },
              },
            ],
          },
        },
      ],
    }),
  );
  const runtime = new OpenRouterAgentRuntime(
    config,
    fetcher.fetch,
    new ThrowingAgentToolOperationDispatcher("backend unavailable"),
  );
  const result = await runtime.handleTelegramRequest(request);

  assert.equal(result.status, "failed");
  assert.equal(result.error, "backend unavailable");
  assert.equal(result.toolCalls.length, 1);
  assert.deepEqual(result.toolCalls[0]?.toolName, "tasks.create");
  assert.deepEqual(result.toolCalls[0]?.arguments, {
    projectId: "44444444-4444-4444-8444-444444444444",
    title: "Follow up",
  });
  assert.deepEqual(result.toolCalls[0]?.result, null);
  assert.deepEqual(result.toolCalls[0]?.status, "error");
  assert.deepEqual(result.toolCalls[0]?.error, "backend unavailable");
  assert.ok(result.toolCalls[0]?.completedAt instanceof Date);
});

test("OpenRouterAgentRuntime advertises scoped MCP task fields and rejects a different workspace before dispatch", async () => {
  const projectId = "44444444-4444-4444-8444-444444444444";
  const taskId = "55555555-5555-4555-8555-555555555555";
  const fetcher = new RecordingOpenRouterFetch(
    toolResponse("change", "task_update", {
      projectId,
      taskId,
      workspaceId: projectId,
      component: "Vocal",
    }),
  );
  const dispatcher = new RecordingAgentToolOperationDispatcher([]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);
  const result = await runtime.handleTelegramRequest(request);
  assert.equal(result.status, "failed");
  assert.match(result.error ?? "", /current user and workspace/u);
  assert.deepEqual(dispatcher.calls, []);
  const body = z
    .object({
      tools: z.array(
        z.object({
          function: z.object({
            name: z.string(),
            parameters: z.object({ properties: z.record(z.string(), z.unknown()) }),
          }),
        }),
      ),
    })
    .parse(parseRequestBody(getOnlyCall(fetcher).init.body));
  const update = body.tools.find((tool) => tool.function.name === "task_update");
  assert.ok(update);
  assert.deepEqual(Object.keys(update.function.parameters.properties).sort(), [
    "component",
    "description",
    "labels",
    "metadata",
    "projectId",
    "taskId",
    "title",
  ]);
});

test("OpenRouterAgentRuntime rejects malformed assistant tool call arguments", async () => {
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: "Task created.",
            tool_calls: [
              {
                id: "call-create-task",
                type: "function",
                function: {
                  name: "tasks.create",
                  arguments: "[]",
                },
              },
            ],
          },
        },
      ],
    }),
  );
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch);

  assert.deepEqual(await runtime.handleTelegramRequest(request), {
    model: "openai/gpt-4.1-mini",
    normalizedIntent: {
      kind: "openrouter_chat_completion",
      source: "telegram",
    },
    finalResponse: "Agent execution failed before producing a response.",
    status: "failed",
    tokenUsage: null,
    cost: null,
    error: "OpenRouter assistant tool call function arguments must parse to an object.",
    toolCalls: [],
  });
});

test("OpenRouterAgentRuntime retries one malformed tool call before dispatching mutations", async () => {
  const projectId = "44444444-4444-4444-8444-444444444444";
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-project-list-invalid",
                type: "function",
                function: { name: "project_list", arguments: '{"query":' },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-project-list-valid",
                type: "function",
                function: { name: "project_list", arguments: "{}" },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, { choices: [{ message: { content: "Found it." } }] }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    successfulToolCall("project_list", {
      kind: "project_list",
      count: 1,
      projects: [{ id: projectId, title: "Camelot" }],
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: { ...request.input, inputText: "Покажи проекты" },
  });

  assert.equal(result.status, "completed");
  assert.deepEqual(
    dispatcher.calls.map((call) => call.toolName),
    ["project_list"],
  );
  assert.equal(fetcher.calls.length, 3);
  const retryBody = parseRequestBody(fetcher.calls[1]?.init.body ?? "");
  assert.ok(isOpenRouterRequestBody(retryBody));
  assert.match(JSON.stringify(retryBody.messages), /valid strict JSON/u);
});

test("OpenRouterAgentRuntime resolves a named project after a guessed id fails", async () => {
  const projectId = "44444444-4444-4444-8444-444444444444";
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-task-list-invalid-project",
                type: "function",
                function: {
                  name: "task_list",
                  arguments: JSON.stringify({
                    projectId: "55555555-5555-4555-8555-555555555555",
                  }),
                },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-project-list",
                type: "function",
                function: { name: "project_list", arguments: "{}" },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, {
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: "call-task-create",
                type: "function",
                function: {
                  name: "task_create",
                  arguments: JSON.stringify({ projectId, title: "Восстание Камелота" }),
                },
              },
            ],
          },
        },
      ],
    }),
    jsonResponse(200, { choices: [{ message: { content: "Done." } }] }),
  ]);
  const dispatcher = new RecordingAgentToolOperationDispatcher([
    {
      toolName: "task_list",
      arguments: { projectId: "55555555-5555-4555-8555-555555555555" },
      result: null,
      status: "error",
      error: "Project was not found.",
      completedAt: new Date("2026-07-18T09:00:00.000Z"),
    },
    successfulToolCall("project_list", {
      kind: "project_list",
      count: 1,
      projects: [{ id: projectId, title: "Съемка мюзикла про короля Артура" }],
    }),
    successfulToolCall("task_create", {
      kind: "task_created",
      projectId,
      taskId: "66666666-6666-4666-8666-666666666666",
      title: "Восстание Камелота",
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch, dispatcher);

  const result = await runtime.handleTelegramRequest({
    ...request,
    input: {
      ...request.input,
      inputText: "Добавь задачу в проект Съемка мюзикла про короля Артура",
    },
  });

  assert.equal(result.status, "completed");
  assert.deepEqual(
    dispatcher.calls.map((call) => call.toolName),
    ["task_list", "project_list", "task_create"],
  );
  const recoveryBody = parseRequestBody(fetcher.calls[1]?.init.body ?? "");
  assert.ok(isOpenRouterRequestBody(recoveryBody));
  assert.equal(recoveryBody.tool_choice, "auto");
});

test("OpenRouterAgentRuntime sends configured attribution headers", async () => {
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(200, {
      choices: [{ message: { content: "Done." } }],
    }),
  );
  const runtime = new OpenRouterAgentRuntime(
    {
      apiKey: "openrouter-secret",
      appTitle: "tAsk Staging",
      fallbackModel: "anthropic/claude-3.5-sonnet",
      model: "openai/gpt-4.1-mini",
      siteUrl: "https://task.example",
    },
    fetcher.fetch,
  );

  await runtime.handleTelegramRequest(request);

  const call = getOnlyCall(fetcher);
  assert.equal(call.init.headers["HTTP-Referer"], "https://task.example");
  assert.equal(call.init.headers["X-Title"], "tAsk Staging");
});

test("OpenRouterAgentRuntime stores failed runs for non-OK OpenRouter responses", async () => {
  const fetcher = new RecordingOpenRouterFetch(
    jsonResponse(401, {
      error: {
        message: "Invalid API key",
      },
    }),
  );
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch);

  assert.deepEqual(await runtime.handleTelegramRequest(request), {
    model: "openai/gpt-4.1-mini",
    normalizedIntent: {
      kind: "openrouter_chat_completion",
      source: "telegram",
    },
    finalResponse: "Agent execution failed before producing a response.",
    status: "failed",
    tokenUsage: null,
    cost: null,
    error: "OpenRouter request failed with status 401: Invalid API key",
    toolCalls: [],
  });
});

test("OpenRouterAgentRuntime stores failed runs for malformed success responses", async () => {
  const fetcher = new RecordingOpenRouterFetch(jsonResponse(200, { choices: [] }));
  const runtime = new OpenRouterAgentRuntime(config, fetcher.fetch);

  assert.deepEqual(await runtime.handleTelegramRequest(request), {
    model: "openai/gpt-4.1-mini",
    normalizedIntent: {
      kind: "openrouter_chat_completion",
      source: "telegram",
    },
    finalResponse: "Agent execution failed before producing a response.",
    status: "failed",
    tokenUsage: null,
    cost: null,
    error: "OpenRouter response did not include an assistant message.",
    toolCalls: [],
  });
});

test("OpenRouterAgentRuntime retries with fallback model after primary failure", async () => {
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(429, { error: { message: "rate limited" } }),
    jsonResponse(200, {
      choices: [{ message: { content: "Fallback handled it." } }],
      usage: {
        total_tokens: 9,
      },
    }),
  ]);
  const runtime = new OpenRouterAgentRuntime(
    {
      ...config,
      fallbackModel: "anthropic/claude-3.5-sonnet",
    },
    fetcher.fetch,
  );

  assert.deepEqual(await runtime.handleTelegramRequest(request), {
    model: "anthropic/claude-3.5-sonnet",
    normalizedIntent: {
      kind: "openrouter_chat_completion",
      source: "telegram",
    },
    finalResponse: "Fallback handled it.",
    status: "completed",
    tokenUsage: {
      total_tokens: 9,
    },
    cost: null,
    error: null,
    toolCalls: [],
  });
  assert.equal(fetcher.calls.length, 2);
  assert.deepEqual(
    fetcher.calls.map((call) => readRequestModel(call.init.body)),
    ["openai/gpt-4.1-mini", "anthropic/claude-3.5-sonnet"],
  );
});

test("OpenRouterAgentRuntime stores combined failure context after fallback failure", async () => {
  const fetcher = new RecordingOpenRouterFetch([
    jsonResponse(429, { error: { message: "rate limited" } }),
    jsonResponse(200, { choices: [] }),
  ]);
  const runtime = new OpenRouterAgentRuntime(
    {
      ...config,
      fallbackModel: "anthropic/claude-3.5-sonnet",
    },
    fetcher.fetch,
  );

  assert.deepEqual(await runtime.handleTelegramRequest(request), {
    model: "anthropic/claude-3.5-sonnet",
    normalizedIntent: {
      kind: "openrouter_chat_completion",
      source: "telegram",
    },
    finalResponse: "Agent execution failed before producing a response.",
    status: "failed",
    tokenUsage: null,
    cost: null,
    error:
      "openai/gpt-4.1-mini: OpenRouter request failed with status 429: rate limited | anthropic/claude-3.5-sonnet: OpenRouter response did not include an assistant message.",
    toolCalls: [],
  });
});

test("OpenRouterAgentRuntime stores failed runs for fetch failures", async () => {
  const runtime = new OpenRouterAgentRuntime(config, async () => {
    throw new Error("network unavailable");
  });

  assert.deepEqual(await runtime.handleTelegramRequest(request), {
    model: "openai/gpt-4.1-mini",
    normalizedIntent: {
      kind: "openrouter_chat_completion",
      source: "telegram",
    },
    finalResponse: "Agent execution failed before producing a response.",
    status: "failed",
    tokenUsage: null,
    cost: null,
    error: "network unavailable",
    toolCalls: [],
  });
});

type OpenRouterFetchCall = {
  url: string;
  init: OpenRouterFetchInit;
};

class RecordingOpenRouterFetch {
  readonly calls: OpenRouterFetchCall[] = [];
  private responseIndex = 0;

  constructor(private readonly responses: OpenRouterFetchResponse | OpenRouterFetchResponse[]) {}

  readonly fetch: OpenRouterFetch = async (
    url: string,
    init: OpenRouterFetchInit,
  ): Promise<OpenRouterFetchResponse> => {
    this.calls.push({ url, init });

    if (!Array.isArray(this.responses)) {
      return this.responses;
    }

    const response = this.responses[this.responseIndex];
    this.responseIndex += 1;

    if (response === undefined) {
      throw new Error("No recorded OpenRouter response for fetch call.");
    }

    return response;
  };
}

class RecordingAgentToolOperationDispatcher implements AgentToolOperationDispatcher {
  readonly calls: AgentToolOperationCall[] = [];
  readonly listContexts: Array<{ userId: string; workspaceId: string }> = [];
  private responseIndex = 0;

  constructor(
    private readonly responses: AgentRuntimeToolCall[],
    private readonly toolDefinitions: readonly IntegrationAgentToolDefinition[] = [],
  ) {}

  async listToolDefinitions(context: {
    userId: string;
    workspaceId: string;
  }): Promise<readonly IntegrationAgentToolDefinition[]> {
    this.listContexts.push(context);
    return this.toolDefinitions;
  }

  async dispatchToolCall(call: AgentToolOperationCall): Promise<AgentRuntimeToolCall> {
    this.calls.push(call);

    const response = this.responses[this.responseIndex];
    this.responseIndex += 1;

    if (response === undefined) {
      throw new Error("No recorded agent tool dispatch response.");
    }

    return response;
  }
}

class ThrowingAgentToolOperationDispatcher implements AgentToolOperationDispatcher {
  constructor(private readonly message: string) {}

  async dispatchToolCall(_call: AgentToolOperationCall): Promise<AgentRuntimeToolCall> {
    throw new Error(this.message);
  }
}

const toolResponse = (
  id: string,
  name: string,
  argumentsValue: Record<string, unknown>,
): OpenRouterFetchResponse =>
  jsonResponse(200, {
    choices: [
      {
        message: {
          content: null,
          tool_calls: [
            {
              id,
              type: "function",
              function: { name, arguments: JSON.stringify(argumentsValue) },
            },
          ],
        },
      },
    ],
  });

function jsonResponse(status: number, body: unknown): OpenRouterFetchResponse {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json(): Promise<unknown> {
      return body;
    },
    async text(): Promise<string> {
      return JSON.stringify(body);
    },
  };
}

function successfulToolCall(
  toolName: string,
  result: Record<string, unknown>,
): AgentRuntimeToolCall {
  return {
    toolName,
    arguments: {},
    result,
    status: "success",
    error: null,
    completedAt: new Date("2026-07-18T09:00:00.000Z"),
  };
}

function getOnlyCall(fetcher: RecordingOpenRouterFetch): OpenRouterFetchCall {
  assert.equal(fetcher.calls.length, 1);
  const [call] = fetcher.calls;

  if (call === undefined) {
    throw new Error("Expected one OpenRouter fetch call.");
  }

  return call;
}

function parseRequestBody(value: string): unknown {
  return JSON.parse(value);
}

function readRequestModel(value: string): unknown {
  const body = parseRequestBody(value);

  if (!isOpenRouterRequestBody(body)) {
    throw new Error("Expected OpenRouter request body to be an object.");
  }

  return body.model;
}

type OpenRouterRequestBody = {
  max_tokens?: unknown;
  model?: unknown;
  messages?: unknown;
  stream?: unknown;
  tool_choice?: unknown;
  tools?: unknown;
};

function isOpenRouterRequestBody(value: unknown): value is OpenRouterRequestBody {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
