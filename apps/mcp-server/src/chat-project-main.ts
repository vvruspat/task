import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as z from "zod/v4";
import { createTaskBackendClient } from "./backend-client.js";
import { createChatProjectServer } from "./chat-project.js";
import { loadTaskMcpConfig } from "./config.js";

const config = loadTaskMcpConfig();
if (!config.integrationContext) throw new Error("Missing tAsk chat project owner");
const projectId = z.uuid().parse(process.env["TASK_MCP_PROJECT_ID"]);
const server = createChatProjectServer(
  createTaskBackendClient({ baseUrl: config.backendBaseUrl }),
  {
    ...config.integrationContext,
    projectId,
  },
);
await server.connect(new StdioServerTransport());
