import { z } from "zod";

export function monitorConfig(): { workspaceId: string; secret: string } | null {
  const workspace = z.uuid().toLowerCase().safeParse(process.env["HERMES_MONITOR_WORKSPACE_ID"]);
  const secret = process.env["HERMES_MONITOR_SECRET"];
  if (!workspace.success || !secret || secret.length < 32 || secret.trim() !== secret) return null;
  return { workspaceId: workspace.data, secret };
}

export function hermesTelegramEnabled(workspaceId: string): boolean {
  return (
    Boolean(process.env["HERMES_TELEGRAM_URL"]) && monitorConfig()?.workspaceId === workspaceId
  );
}

export function monitorMcpEnabled(): boolean {
  return process.env["HERMES_MONITOR_MCP_ENABLED"] === "true";
}

export function monitorRepliesEnabled(): boolean {
  return (
    process.env["HERMES_MONITOR_SEND_REPLIES"] === "true" &&
    Boolean(process.env["TELEGRAM_BOT_TOKEN"])
  );
}
