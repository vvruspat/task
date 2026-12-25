import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as z from "zod/v4";
import { createTaskBackendClient } from "./backend-client.js";
import { createChatProjectServer } from "./chat-project.js";
import { loadTaskMcpConfig } from "./config.js";

const config = loadTaskMcpConfig();
if (!config.integrationContext) throw new Error("Missing tAsk chat project owner");
const { TASK_MCP_PROJECT_ID, TASK_MCP_CHAT_WRITE_ENABLED } = process.env;
const projectId = z.uuid().parse(TASK_MCP_PROJECT_ID);
const allowWrites =
  z.enum(["true", "false"]).optional().parse(TASK_MCP_CHAT_WRITE_ENABLED) === "true";
const server = createChatProjectServer(
  createTaskBackendClient({ baseUrl: config.backendBaseUrl }),
  {
    ...config.integrationContext,
    projectId,
  },
  { allowWrites },
);
await server.connect(new StdioServerTransport());
