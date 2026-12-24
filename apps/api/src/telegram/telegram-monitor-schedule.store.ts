import type { EntityManager } from "typeorm";
import type { MonitorSchedule } from "./telegram-monitor.contracts.js";

// Compute each occurrence from a local calendar date, never by adding 24h to a UTC timestamp.
// The same expression is used for installation, resume, and advancement after a due occurrence.
export const nextOccurrenceSql = `(
 SELECT min(instant) FROM (
   SELECT day, (day + s.local_time) AT TIME ZONE s.zone AS instant
   FROM (SELECT ($1::timestamptz AT TIME ZONE s.zone)::date+n AS day FROM generate_series(0,7) n) days
 ) slots WHERE extract(isodow FROM day)::int=ANY(s.weekdays) AND instant>$1::timestamptz
)`;

export async function saveSchedule(
  manager: EntityManager,
  ruleId: number,
  schedule: MonitorSchedule,
): Promise<void> {
  await manager.query(
    `INSERT INTO telegram_monitor_schedules(rule_id,weekdays,local_time,zone,next_at)
 SELECT $2,s.weekdays,s.local_time,s.zone,${nextOccurrenceSql}
 FROM (VALUES($3::smallint[],$4::time,$5::text)) s(weekdays,local_time,zone)`,
    ["now", ruleId, schedule.weekdays, schedule.time, schedule.zone],
  );
}

export async function resumeSchedule(manager: EntityManager, ruleId: number): Promise<string> {
  const [row] = await manager.query<{ next: string }[]>(
    `WITH updated AS (
 UPDATE telegram_monitor_schedules s SET next_at=${nextOccurrenceSql} WHERE rule_id=$2 RETURNING zone,next_at)
 SELECT to_char(next_at AT TIME ZONE zone,'DD.MM.YYYY HH24:MI')||' ('||zone||')' AS next FROM updated`,
    ["now", ruleId],
  );
  if (!row) throw new Error("Missing monitor schedule.");
  await manager.query(
    `UPDATE telegram_monitor_rules SET allowed_tools=$2,allowed_writes='{}',allow_reply=true WHERE id=$1`,
    [ruleId, ["project_list", "task_list", "status_list", "member_list", "task_lookup"]],
  );
  return row.next;
}

// The existing Hermes poll drives the clock. Claim and advance in the same transaction.
// Expired slots advance without sending late reports after extended downtime.
export async function enqueueScheduledPosts(
  manager: EntityManager,
  workspaceId: string,
  activeJoins: string,
  scope: string,
): Promise<void> {
  await manager.query(
    `WITH due AS (
 SELECT r.id,s.next_at AS scheduled_for ${activeJoins}
 WHERE r.workspace_id=$2 AND r.automation AND ${scope} AND s.next_at<=now()
 ORDER BY s.next_at LIMIT 32 FOR UPDATE OF r SKIP LOCKED
 ), advanced AS (
 UPDATE telegram_monitor_schedules s SET next_at=${nextOccurrenceSql}
 FROM due WHERE s.rule_id=due.id RETURNING s.rule_id,due.scheduled_for)
 INSERT INTO telegram_monitor_events(rule_id,scheduled_for)
 SELECT rule_id,scheduled_for FROM advanced WHERE scheduled_for>now()-interval '30 minutes'
 ON CONFLICT(rule_id,scheduled_for) DO NOTHING`,
    ["now", workspaceId],
  );
}
