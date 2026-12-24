import type { EntityManager } from "typeorm";
import type { MonitorContext, MonitorProject } from "./telegram-monitor.contracts.js";

// Check the current connection generation, role and consent at both ingress and dispatch.
const activeMonitor = `
 FROM telegram_monitors m
 JOIN telegram_chats c ON c.id=m.chat_id AND c.history_access_enabled
 JOIN integration_connections i ON i.id=m.connection_id AND i.connected_at=m.connected_at
    AND i.provider_account_id=c.telegram_chat_id::text AND i.status='connected'
 JOIN workspace_integrations w ON w.id=i.workspace_integration_id AND w.workspace_id=m.workspace_id
    AND w.plugin_key='telegram' AND w.status='connected'
 JOIN workspace_members u ON u.workspace_id=m.workspace_id AND u.user_id=m.enabled_by
    AND u.role IN ('owner','admin')
 JOIN telegram_monitor_projects b ON b.chat_id=c.id
 JOIN projects p ON p.id=b.project_id AND p.archived_at IS NULL`;

export async function observesAudio(manager: EntityManager, chatId: string): Promise<boolean> {
  const rows = await manager.query<{ id: string }[]>(
    `SELECT c.id ${activeMonitor} WHERE c.id=$1 LIMIT 1`,
    [chatId],
  );
  return rows.length !== 0;
}

type Candidate = {
  id: string;
  chatId: string;
  fileName: string;
  caption: string;
  replies: string[];
};

// Only explicit replies in the same topic belong to this file.
const replyFilter = `r.telegram_chat_id=h.telegram_chat_id
 AND r.telegram_thread_id IS NOT DISTINCT FROM h.telegram_thread_id
 AND r.reply_to_telegram_message_id=h.telegram_message_id AND NOT r.sender_is_bot
 AND r.text <> '' AND r.text NOT LIKE '/%'
 AND r.created_at BETWEEN a.created_at AND a.created_at+interval '3 minutes'`;

export async function takeMonitorContext(
  manager: EntityManager,
  workspaceId: string,
): Promise<MonitorContext | null> {
  await manager.query(
    `DELETE FROM telegram_monitor_audio a USING telegram_monitors m
   WHERE a.chat_id=m.chat_id AND m.workspace_id=$1 AND a.created_at<now()-interval '24 hours'`,
    [workspaceId],
  );
  // A locked row is never offered to a second poller. Do not hold this transaction during inference.
  const [candidate] = await manager.query<Candidate[]>(
    `
  SELECT a.message_id AS id, a.chat_id AS "chatId",a.file_name AS "fileName",left(h.text,512) AS caption,
    ARRAY(SELECT left(r.text,384) FROM telegram_chat_messages r WHERE ${replyFilter}
      ORDER BY r.telegram_message_id DESC LIMIT 6) AS replies
  FROM telegram_monitor_audio a JOIN telegram_chat_messages h ON h.id=a.message_id
  WHERE a.dispatched_at IS NULL AND a.created_at<=now()-interval '60 seconds'
    AND EXISTS (SELECT 1 ${activeMonitor} WHERE m.workspace_id=$1 AND c.id=a.chat_id)
    AND (a.created_at<=now()-interval '3 minutes' OR NOT EXISTS (
      SELECT 1 FROM telegram_chat_messages r WHERE ${replyFilter} AND r.created_at>now()-interval '60 seconds'))
  ORDER BY a.created_at,a.message_id LIMIT 1 FOR UPDATE OF a SKIP LOCKED`,
    [workspaceId],
  );
  if (!candidate) return null;
  const projects = await manager.query<MonitorProject[]>(
    `
  SELECT left(p.title,128) AS title, ARRAY(
    SELECT left(t.title,128) FROM tasks t
    WHERE t.project_id=p.id AND t.workspace_id=m.workspace_id AND t.archived_at IS NULL
      AND t.parent_task_id IS NULL ORDER BY t.updated_at DESC,t.id LIMIT 30
  ) AS tasks ${activeMonitor}
  WHERE m.workspace_id=$1 AND c.id=$2 ORDER BY p.id LIMIT 8`,
    [workspaceId, candidate.chatId],
  );
  if (!projects.length) return null;
  await manager.query("UPDATE telegram_monitor_audio SET dispatched_at=now() WHERE message_id=$1", [
    candidate.id,
  ]);
  return {
    fileName: candidate.fileName,
    caption: candidate.caption,
    replies: candidate.replies.reverse(),
    projects,
  };
}
