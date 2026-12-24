import { BadRequestException } from "@nestjs/common";
import type { EntityManager } from "typeorm";
import type {
  IntegrationConnectionEntity,
  TelegramChatEntity,
} from "../persistence/entities/index.js";

type Binding = { connectionId: string; projects: string[] };

export async function listMonitorProjects(
  manager: EntityManager,
  workspaceId: string,
): Promise<Map<string, string[]>> {
  const rows = await manager.query<Binding[]>(
    `
   SELECT m.connection_id AS "connectionId",array_agg(b.project_id ORDER BY b.project_id) AS projects
   FROM telegram_monitors m
   JOIN integration_connections c ON c.id=m.connection_id AND c.connected_at=m.connected_at
   JOIN telegram_monitor_projects b ON b.chat_id=m.chat_id
   JOIN projects p ON p.id=b.project_id AND p.archived_at IS NULL
   WHERE m.workspace_id=$1
   GROUP BY m.connection_id`,
    [workspaceId],
  );
  return new Map(rows.map((row) => [row.connectionId, row.projects]));
}

// Connection timestamps distinguish a new authorization for the same Telegram chat.
export async function discardOldMonitor(
  manager: EntityManager,
  chatId: string,
  connectionId: string,
): Promise<void> {
  await manager.query(
    `DELETE FROM telegram_monitors m WHERE chat_id=$1 AND NOT EXISTS
    (SELECT 1 FROM integration_connections i WHERE i.id=$2 AND i.id=m.connection_id AND i.connected_at=m.connected_at)`,
    [chatId, connectionId],
  );
}

// The chat lock serializes scope changes with rule creation and passive ingress.
export async function replaceMonitorProjects(
  manager: EntityManager,
  chat: TelegramChatEntity,
  connection: IntegrationConnectionEntity,
  userId: string,
  projectIds: string[],
  preserveMonitorRules: boolean,
): Promise<void> {
  if (projectIds.length) {
    const current = await manager.query<{ id: string }[]>(
      `SELECT b.project_id AS id
    FROM telegram_monitors m
    JOIN telegram_monitor_projects b ON b.chat_id=m.chat_id
    JOIN integration_connections i ON i.id=m.connection_id AND i.connected_at=m.connected_at
    JOIN projects p ON p.id=b.project_id AND p.archived_at IS NULL
    WHERE m.chat_id=$1 AND m.connection_id=$2 AND m.enabled_by=$3`,
      [chat.id, connection.id, userId],
    );
    if (
      current.length === projectIds.length &&
      current.every((project) => projectIds.includes(project.id))
    )
      return;
  }
  if (projectIds.length === 0 && !preserveMonitorRules) {
    await manager.query("DELETE FROM telegram_monitors WHERE chat_id=$1", [chat.id]);
    return;
  }
  if (connection.status !== "connected" || !chat.historyAccessEnabled)
    throw new BadRequestException("Monitoring requires an active chat and history access.");
  // Keep the rules on a project change, but invalidate all work prepared with the previous scope.
  await discardOldMonitor(manager, chat.id, connection.id);
  await manager.query(
    "DELETE FROM telegram_monitor_events e USING telegram_monitor_rules r WHERE r.chat_id=$1 AND e.rule_id=r.id",
    [chat.id],
  );
  await manager.query(
    "UPDATE telegram_monitor_rules SET automation=false, allowed_tools=NULL,allowed_writes=NULL,allow_reply=false, project_scope=NULL WHERE chat_id=$1 AND automation",
    [chat.id],
  );
  await manager.query("DELETE FROM telegram_monitor_projects WHERE chat_id=$1", [chat.id]);
  if (!projectIds.length) return;
  await manager.query(
    `INSERT INTO telegram_monitors (chat_id,workspace_id,connection_id,enabled_by,connected_at)
 SELECT $1,$2,id,$3,connected_at FROM integration_connections WHERE id=$4 AND status='connected'
 ON CONFLICT(chat_id) DO UPDATE SET enabled_by=EXCLUDED.enabled_by`,
    [chat.id, chat.workspaceId, userId, connection.id],
  );
  const projects = await manager.query<{ id: string }[]>(
    `INSERT INTO telegram_monitor_projects (chat_id,workspace_id,project_id)
 SELECT $1,workspace_id,id FROM projects WHERE workspace_id=$2 AND id=ANY($3::uuid[]) AND archived_at IS NULL
 RETURNING project_id AS id`,
    [chat.id, chat.workspaceId, projectIds],
  );
  if (projects.length !== projectIds.length)
    throw new BadRequestException("Selected projects must be active in this workspace.");
}
