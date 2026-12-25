import { randomUUID } from "node:crypto";
import type { EntityManager } from "typeorm";
import {
  monitorConfig,
  monitorMcpEnabled,
  monitorRepliesEnabled,
} from "./telegram-monitor.config.js";
import type {
  MonitorBatch,
  MonitorDecision,
  MonitorDestination,
  MonitorMessage,
  MonitorRuleRequest,
  MonitorRuleResult,
} from "./telegram-monitor.contracts.js";
import {
  enqueueScheduledPosts,
  resumeSchedule,
  saveSchedule,
} from "./telegram-monitor-schedule.store.js";
import { discardOldMonitor } from "./telegram-monitor-settings.js";

// Only rules authored by a current manager on this generation of the chat can run.
export const telegramConnectionJoin = `
 JOIN integration_connections i ON i.provider_account_id=c.telegram_chat_id::text AND i.status='connected'
 JOIN workspace_integrations w ON w.id=i.workspace_integration_id AND w.workspace_id=c.workspace_id
    AND w.plugin_key='telegram' AND w.status='connected'`;
export const activeRuleJoins = `
 FROM telegram_monitor_rules r
 LEFT JOIN telegram_monitor_schedules s ON s.rule_id=r.id
 JOIN telegram_monitors m ON m.chat_id=r.chat_id
 JOIN telegram_chats c ON c.id=m.chat_id AND c.history_access_enabled
 ${telegramConnectionJoin}
 JOIN workspace_members u ON u.workspace_id=r.workspace_id AND u.user_id=r.author_id
    AND u.role IN ('owner','admin') AND i.id=m.connection_id AND i.connected_at=m.connected_at`;
export const currentMonitorScope = `r.project_scope=ARRAY(SELECT b.project_id FROM telegram_monitor_projects b JOIN projects p ON p.id=b.project_id AND p.archived_at IS NULL WHERE b.chat_id=r.chat_id ORDER BY b.project_id)`;
const activeRules = `${activeRuleJoins} WHERE (NOT r.automation OR ${currentMonitorScope})`;
type Rule = {
  id: number;
  instruction: string;
  author: string;
  automation: boolean;
  tools: string[] | null;
  scheduled: boolean;
  timing: string | null;
};
async function setAutomation(
  manager: EntityManager,
  ruleId: number,
  enabled: boolean,
  source: string,
): Promise<string> {
  await manager.query("DELETE FROM telegram_monitor_events WHERE rule_id=$1", [ruleId]);
  const [updated] = await manager.query<{ scope: string[] }[]>(
    `WITH changed AS (UPDATE telegram_monitor_rules r SET automation=$2, allowed_tools=NULL,allowed_writes=NULL,allow_reply=false,source_message_id=$3,
 project_scope=CASE WHEN $2 THEN ARRAY(SELECT project_id FROM telegram_monitor_projects WHERE chat_id=r.chat_id ORDER BY project_id) END
 WHERE r.id=$1 RETURNING project_scope) SELECT project_scope AS scope FROM changed`,
    [ruleId, enabled, source],
  );
  if (!enabled) return "Автоматические действия отключены.";
  const scope = updated?.scope.length ? "для выбранных проектов" : "во всём пространстве";
  return `Действия MCP включены ${scope}. Выполняю от твоего имени без повторного подтверждения. Остановить — «отключи действия для правила ${ruleId}».`;
}

function accepted(message: string): MonitorRuleResult {
  return { ok: true, message };
}
function denied(message: string): MonitorRuleResult {
  return { ok: false, message };
}

export async function manageMonitorRules(
  manager: EntityManager,
  input: MonitorRuleRequest,
): Promise<MonitorRuleResult> {
  const { workspaceId, userId, telegramChatId, telegramThreadId, sourceMessageId, command } = input;
  const [chat] = await manager.query<{ id: string; connectionId: string }[]>(
    `SELECT c.id,i.id AS "connectionId" FROM telegram_chats c ${telegramConnectionJoin}
 JOIN workspace_members u ON u.workspace_id=c.workspace_id AND u.user_id=$3 AND u.role IN ('owner','admin')
 WHERE c.workspace_id=$1 AND c.telegram_chat_id=$2 AND c.history_access_enabled
 LIMIT 1 FOR UPDATE OF c FOR SHARE OF u,i`,
    [workspaceId, telegramChatId, userId],
  );
  if (!chat)
    return denied(
      "Правила доступны владельцу и администраторам подключённого пространства, если для чата включена история.",
    );
  if (
    ((command.kind === "save" && command.automation) ||
      (command.kind === "automation" && command.enabled)) &&
    (!monitorMcpEnabled() || monitorConfig()?.workspaceId !== workspaceId)
  )
    return denied("Автоматические действия Hermes для этого пространства выключены.");
  if (command.kind === "save") {
    if (command.schedule && !command.automation)
      return denied("Для расписания требуется автоматическое выполнение.");
    if (monitorConfig()?.workspaceId !== workspaceId)
      return denied("Hermes пока не настроен для этого пространства.");
    if (!command.instruction || command.instruction.length > 1000)
      return denied("Пришли инструкцию длиной от 1 до 1000 символов.");
    await discardOldMonitor(manager, chat.id, chat.connectionId);
    await manager.query(
      `INSERT INTO telegram_monitors(chat_id,workspace_id,connection_id,enabled_by,connected_at)
   SELECT $1,$2,id,$3,connected_at FROM integration_connections WHERE id=$4 ON CONFLICT(chat_id) DO NOTHING`,
      [chat.id, workspaceId, userId, chat.connectionId],
    );
  }
  const rules = await manager.query<Rule[]>(
    `SELECT r.id,r.instruction,r.author_id AS author,r.automation,r.allowed_tools AS tools,s.rule_id IS NOT NULL AS scheduled, array_to_string(s.weekdays,',') || ' / ' || to_char(s.local_time,'HH24:MI') || ' ' || s.zone AS timing FROM telegram_monitor_rules r
 LEFT JOIN telegram_monitor_schedules s ON s.rule_id=r.id
 JOIN telegram_monitors m ON m.chat_id=r.chat_id
 JOIN integration_connections i ON i.id=m.connection_id AND i.connected_at=m.connected_at
 WHERE r.chat_id=$1 AND r.thread_id IS NOT DISTINCT FROM $2::bigint AND i.id=$3 ORDER BY r.id FOR UPDATE OF r`,
    [chat.id, telegramThreadId, chat.connectionId],
  );
  if (command.kind === "list") {
    if (!rules.length)
      return accepted("В этой беседе нет правил. Напиши «Запомни правило: если …, то …».");
    return accepted(
      rules
        .map(
          (rule) =>
            `№${rule.id} · ${rule.scheduled ? (rule.automation ? "по расписанию " : "пауза ") + rule.timing + " · " : rule.automation ? "MCP (" + (rule.tools?.join(", ") ?? "до первого совпадения") + ") · " : ""}${rule.instruction.slice(0, 240)}${rule.instruction.length > 240 ? "…" : ""}`,
        )
        .join("\n"),
    );
  }
  if (command.kind === "clear") {
    await manager.query(
      "DELETE FROM telegram_monitor_rules WHERE chat_id=$1 AND thread_id IS NOT DISTINCT FROM $2::bigint",
      [chat.id, telegramThreadId],
    );
    return accepted("Удалил правила и очередь этой беседы.");
  }
  if (command.kind === "remove") {
    const deleted = await manager.query<{ id: number }[]>(
      "WITH removed AS (DELETE FROM telegram_monitor_rules WHERE id=$1 AND chat_id=$2 AND thread_id IS NOT DISTINCT FROM $3::bigint RETURNING id) SELECT id FROM removed",
      [command.id, chat.id, telegramThreadId],
    );
    return deleted.length
      ? accepted(`Удалил правило №${command.id}.`)
      : denied("Такого правила в этой беседе нет.");
  }
  if (command.kind === "automation") {
    const rule = rules.find((r) => r.id === command.id);
    if (!rule) return denied("Такого правила в этой беседе нет.");
    if (command.enabled && rule.author !== userId)
      return denied("Включить действия может только автор правила.");
    if (rule.automation === command.enabled)
      return accepted(command.enabled ? "Действия уже включены." : "Действия уже отключены.");
    const mode = await setAutomation(manager, rule.id, command.enabled, sourceMessageId);
    if (!rule.scheduled) return accepted(mode);
    if (!command.enabled) return accepted("Публикации по расписанию приостановлены.");
    return accepted(
      "Публикации возобновлены. Следующий запуск — " + (await resumeSchedule(manager, rule.id)),
    );
  }
  const { instruction, literal, id } = command;
  if (id !== null && !rules.some((rule) => rule.id === id))
    return denied("Такого правила в этой беседе нет.");
  if (rules.some((rule) => rule.instruction === instruction && rule.id !== id))
    return denied("Такое правило здесь уже есть.");
  if (id === null && rules.length >= 8)
    return denied("В этой беседе уже восемь правил. Измени или удали одно из них.");
  let ruleId = id;
  if (ruleId === null) {
    const [created] = await manager.query<{ id: number }[]>(
      `INSERT INTO telegram_monitor_rules
   (chat_id,workspace_id,author_id,thread_id,source_message_id,instruction,literal) VALUES ($1,$2,$3,$4,$5,$6,$7)
   ON CONFLICT(chat_id,source_message_id) DO NOTHING RETURNING id`,
      [chat.id, workspaceId, userId, telegramThreadId, sourceMessageId, instruction, literal],
    );
    if (!created) return denied("Это сообщение уже обработано.");
    ruleId = created.id;
  } else {
    await setAutomation(manager, ruleId, false, sourceMessageId);
    await manager.query("DELETE FROM telegram_monitor_schedules WHERE rule_id=$1", [ruleId]);
    await manager.query(
      "UPDATE telegram_monitor_rules SET instruction=$1,literal=$2,author_id=$3,source_message_id=$4 WHERE id=$5",
      [instruction, literal, userId, sourceMessageId, ruleId],
    );
  }
  const mode = command.automation
    ? await setAutomation(manager, ruleId, true, sourceMessageId)
    : monitorRepliesEnabled()
      ? "Могу отвечать только в этой беседе. Внешние действия не выполняю."
      : "Пока включён только анализ без отправки ответов.";
  if (command.schedule) {
    await saveSchedule(manager, ruleId, command.schedule);
    const next = await resumeSchedule(manager, ruleId);
    const delivery = monitorRepliesEnabled()
      ? "Буду публиковать здесь отдельным сообщением."
      : "Сейчас включён только предпросмотр без отправки.";
    return accepted(
      `Сохранил правило №${ruleId}. Следующий запуск — ${next}. ${delivery} Доступ к данным только для чтения. Отмена — «отмени правило ${ruleId}».`,
    );
  }
  const condition = literal
    ? `Передаю модели сообщения с текстом «${literal}» без учёта регистра.`
    : "Передаю модели новые сообщения этой темы группами для проверки по смыслу.";
  return accepted(
    `Сохранил правило №${ruleId}. ${condition} ${mode}\nОтмена — «отмени правило ${ruleId}».`,
  );
}

export async function matchingRuleIds(
  manager: EntityManager,
  chatId: string,
  threadId: string | null,
  messageId: string,
  text: string,
  attachment: string | null,
): Promise<number[]> {
  const rules = await manager.query<{ id: number; literal: string | null }[]>(
    `SELECT r.id,r.literal ${activeRules}
 AND s.rule_id IS NULL AND r.chat_id=$1 AND r.thread_id IS NOT DISTINCT FROM $2::bigint AND r.source_message_id<$3::bigint AND (NOT r.automation OR $4)`,
    [chatId, threadId, messageId, monitorMcpEnabled()],
  );
  const content = (text + "\n" + (attachment ?? "")).toLowerCase();
  return rules
    .filter((rule) => rule.literal === null || content.includes(rule.literal.toLowerCase()))
    .map((rule) => rule.id);
}

type EventRow = MonitorMessage & { id: string; scheduledFor: Date | null };
export async function takeMonitorContext(
  manager: EntityManager,
  workspaceId: string,
): Promise<MonitorBatch | null> {
  await manager.query(
    `DELETE FROM telegram_monitor_events e USING telegram_monitor_rules r
 WHERE e.rule_id=r.id AND r.workspace_id=$1 AND e.created_at<now()-interval '24 hours'`,
    [workspaceId],
  );
  // A lost response after a mutation is ambiguous. Never replay that batch automatically.
  await manager.query(
    `UPDATE telegram_monitor_events e SET finished_at=now(),token_hash=NULL FROM telegram_monitor_rules r
   WHERE e.rule_id=r.id AND r.workspace_id=$1 AND e.write_started_at IS NOT NULL AND e.finished_at IS NULL
   AND e.claimed_at<=now()-interval '5 minutes'`,
    [workspaceId],
  );
  if (monitorMcpEnabled())
    await enqueueScheduledPosts(manager, workspaceId, activeRuleJoins, currentMonitorScope);
  // A rule is the unit of work. Let a worker retry an abandoned lease after five minutes.
  const [rule] = await manager.query<
    { id: number; instruction: string; chatId: string; automation: boolean }[]
  >(
    `
 SELECT r.id,r.instruction,r.automation,r.chat_id AS "chatId" ${activeRules} AND r.workspace_id=$1 AND (NOT r.automation OR $2)
 AND NOT EXISTS (SELECT 1 FROM telegram_monitor_events busy WHERE busy.rule_id=r.id AND busy.finished_at IS NULL AND busy.claimed_at>now()-interval '5 minutes')
 AND EXISTS (SELECT 1 FROM telegram_monitor_events e WHERE e.rule_id=r.id AND e.finished_at IS NULL
 AND (CASE WHEN e.scheduled_for IS NOT NULL THEN r.automation AND e.scheduled_for>now()-interval '30 minutes'
 ELSE r.literal IS NOT NULL OR e.created_at<=now()-interval '2 minutes' END))
 ORDER BY (SELECT min(e.created_at) FROM telegram_monitor_events e WHERE e.rule_id=r.id AND e.finished_at IS NULL),r.id
 LIMIT 1 FOR UPDATE OF r SKIP LOCKED`,
    [workspaceId, monitorMcpEnabled()],
  );
  if (!rule) return null;
  const rows = await manager.query<EventRow[]>(
    `
 SELECT e.event_id AS id,coalesce(left(h.text,2000),'') AS text,e.attachment,e.scheduled_for AS "scheduledFor"
 FROM telegram_monitor_events e LEFT JOIN telegram_chat_messages h ON h.id=e.message_id
 WHERE e.rule_id=$1 AND e.finished_at IS NULL AND (e.scheduled_for IS NULL OR e.scheduled_for>now()-interval '30 minutes') ORDER BY h.telegram_message_id LIMIT 20
 FOR UPDATE OF e`,
    [rule.id],
  );
  if (!rows.length) return null;
  const batchId = randomUUID();
  await manager.query(
    `UPDATE telegram_monitor_events e SET batch_id=$1,token_hash=NULL,claimed_at=now(),batch_position=selected.ordinality-1
     FROM unnest($3::uuid[]) WITH ORDINALITY AS selected(id,ordinality)
     WHERE e.rule_id=$2 AND e.event_id=selected.id`,
    [batchId, rule.id, rows.map((row) => row.id)],
  );
  const projects = await manager.query<{ title: string }[]>(
    `SELECT left(p.title,128) AS title FROM telegram_monitor_projects b JOIN projects p ON p.id=b.project_id AND p.archived_at IS NULL WHERE b.chat_id=$1 ORDER BY p.id LIMIT 8`,
    [rule.chatId],
  );
  return {
    batchId,
    ...(rule.automation ? { automation: true } : {}),
    ...(rows[0]?.scheduledFor ? { scheduled: true } : {}),
    context: {
      instruction: rule.instruction,
      messages: rows.map(({ text, attachment, scheduledFor }) => ({
        text: scheduledFor?.toISOString() ?? text,
        attachment,
      })),
      projects: projects.map((p) => p.title),
    },
  };
}

export async function finishMonitorBatch(
  manager: EntityManager,
  workspaceId: string,
  decision: MonitorDecision,
): Promise<MonitorDestination | null> {
  const [rule] = await manager.query<{ id: number }[]>(
    `SELECT r.id ${activeRules} AND r.workspace_id=$1 AND (NOT r.automation OR ($3 AND (NOT $4 OR r.allow_reply))) AND EXISTS
 (SELECT 1 FROM telegram_monitor_events e WHERE e.rule_id=r.id AND e.batch_id=$2 AND e.finished_at IS NULL AND e.claimed_at>now()-interval '5 minutes'
  AND (NOT r.automation OR NOT $4 OR (e.token_hash IS NOT NULL AND e.batch_position=$5)))
 FOR UPDATE OF r`,
    [
      workspaceId,
      decision.batchId,
      monitorMcpEnabled(),
      decision.reply !== null,
      decision.messageIndex,
    ],
  );
  if (!rule) return null;
  const [target] = await manager.query<MonitorDestination[]>(
    `SELECT c.telegram_chat_id::text AS "chatId",r.thread_id::text AS "threadId",h.telegram_message_id::text AS "messageId"
 FROM telegram_monitor_events e JOIN telegram_monitor_rules r ON r.id=e.rule_id JOIN telegram_chats c ON c.id=r.chat_id
 LEFT JOIN telegram_chat_messages h ON h.id=e.message_id
 WHERE e.rule_id=$1 AND e.batch_id=$2 AND e.finished_at IS NULL AND e.batch_position=$3 FOR UPDATE OF e`,
    [rule.id, decision.batchId, decision.messageIndex ?? 0],
  );
  if (!target) return null;
  await manager.query(
    "UPDATE telegram_monitor_events SET finished_at=now(),token_hash=NULL WHERE rule_id=$1 AND batch_id=$2",
    [rule.id, decision.batchId],
  );
  return target;
}
