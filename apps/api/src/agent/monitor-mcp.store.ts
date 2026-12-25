import { createHash, randomUUID } from "node:crypto";
import { ForbiddenException, UnauthorizedException } from "@nestjs/common";
import type { EntityManager } from "typeorm";
import { monitorConfig, monitorMcpEnabled } from "../telegram/telegram-monitor.config.js";
import type { MonitorSessionRequest, MonitorTool } from "../telegram/telegram-monitor.contracts.js";
import { activeRuleJoins, currentMonitorScope } from "../telegram/telegram-monitor.store.js";
import type { TelegramAgentRuntimeContext } from "./agent.runtime.js";
import type { AgentToolOperationCall } from "./agent-tool-dispatcher.js";

export type MonitorLease = TelegramAgentRuntimeContext & {
  ruleId: number;
  batchId: string;
  position: number;
  scheduled: boolean;
  projects: string[];
  tools: string[] | null;
  writes: string[] | null;
  allowReply: boolean;
};

function digest(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

// Lock the rule before the event, as in complete(). Recheck on each operation,
// including membership, connection generation, project bindings and expiration.
export async function lockedLease(
  manager: EntityManager,
  key: Pick<MonitorSessionRequest, "batchId" | "messageIndex"> | string,
): Promise<MonitorLease> {
  const config = monitorConfig();
  if (!config || !monitorMcpEnabled()) throw new UnauthorizedException();
  const token = typeof key === "string";
  const [lease] = await manager.query<MonitorLease[]>(
    `
 SELECT r.id AS "ruleId",r.workspace_id AS "workspaceId",r.author_id AS "userId",
    r.project_scope AS projects,r.allowed_tools AS tools,r.allowed_writes AS writes,r.allow_reply AS "allowReply",r.instruction AS "inputText",
    c.telegram_chat_id::text AS "telegramChatId",r.thread_id::text AS "telegramThreadId",
    e.scheduled_for IS NOT NULL AS scheduled,h.telegram_message_id::text AS "telegramMessageId",e.batch_id AS "batchId",e.batch_position AS position
 ${activeRuleJoins} JOIN telegram_monitor_events e ON e.rule_id=r.id
    LEFT JOIN telegram_chat_messages h ON h.id=e.message_id WHERE r.workspace_id=$1 AND r.automation AND e.finished_at IS NULL AND e.claimed_at>now()-interval '5 minutes'
 AND ${currentMonitorScope}
 AND ${token ? "e.token_hash=$2" : "e.batch_id=$2 AND e.batch_position=$3"}
 FOR UPDATE OF r,e FOR SHARE OF u,i,w,c`,
    token ? [config.workspaceId, digest(key)] : [config.workspaceId, key.batchId, key.messageIndex],
  );
  if (!lease) throw new UnauthorizedException("Monitor lease unavailable.");
  if (lease.projects.length === 1) lease.projectId = lease.projects[0] ?? null;
  return lease;
}

export async function grantLease(
  manager: EntityManager,
  lease: MonitorLease,
  tools: MonitorTool[],
  allowReply: boolean,
): Promise<string> {
  if (!lease.tools)
    await manager.query(
      "UPDATE telegram_monitor_rules SET allowed_tools=$2,allowed_writes=$3,allow_reply=$4 WHERE id=$1",
      [
        lease.ruleId,
        tools.map((tool) => tool.name),
        tools.filter((tool) => tool.mutation).map((tool) => tool.name),
        allowReply,
      ],
    );
  const token = randomUUID();
  // Only one message may hold a capability for this batch.
  await manager.query(
    "UPDATE telegram_monitor_events SET token_hash=CASE WHEN batch_position=$2 THEN $3 END WHERE batch_id=$1",
    [lease.batchId, lease.position, digest(token)],
  );
  return token;
}

export async function reserveCall(
  manager: EntityManager,
  token: string,
  call: AgentToolOperationCall,
  mutation: boolean,
): Promise<void> {
  const lease = await lockedLease(manager, token);
  if (
    !lease.tools?.includes(call.toolName) ||
    (mutation && (lease.scheduled || !lease.writes?.includes(call.toolName)))
  )
    throw new ForbiddenException();
  // jsonb canonicalizes key order. The transaction commits before any external side effect.
  const [receipt] = await manager.query<{ id: string }[]>(
    `INSERT INTO telegram_monitor_mcp_calls
 (id,workspace_id,author_id,rule_id,batch_id,tool_name,mutation,argument_hash)
 SELECT $1,$2,$3,$4,$5,$6,$7,encode(sha256(convert_to($8::jsonb::text,'UTF8')),'hex')
 FROM telegram_monitor_mcp_calls WHERE batch_id=$5
 HAVING count(*)<16 AND (NOT $7 OR count(*) FILTER (WHERE mutation)<8)
 ON CONFLICT DO NOTHING RETURNING id`,
    [
      call.callId,
      lease.workspaceId,
      lease.userId,
      lease.ruleId,
      lease.batchId,
      call.toolName,
      mutation,
      JSON.stringify(call.arguments),
    ],
  );
  if (!receipt) throw new ForbiddenException("Duplicate write or batch limit reached.");
  if (mutation)
    await manager.query(
      "UPDATE telegram_monitor_events SET write_started_at=coalesce(write_started_at,now()) WHERE batch_id=$1",
      [lease.batchId],
    );
}
