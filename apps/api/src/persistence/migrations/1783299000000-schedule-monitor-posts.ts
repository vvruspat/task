import type { MigrationInterface, QueryRunner } from "typeorm";
export class ScheduleMonitorPosts1783299000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE telegram_monitor_schedules (
    rule_id integer PRIMARY KEY REFERENCES telegram_monitor_rules(id) ON DELETE CASCADE,
    weekdays smallint[] NOT NULL CHECK(cardinality(weekdays) BETWEEN 1 AND 7 AND weekdays <@ ARRAY[1,2,3,4,5,6,7]::smallint[]),
    local_time time NOT NULL,
    zone text NOT NULL,
    next_at timestamptz NOT NULL
  )`);
    await q.query("CREATE INDEX idx_monitor_schedules_due ON telegram_monitor_schedules(next_at)");
    await q.query(`ALTER TABLE telegram_monitor_events DROP CONSTRAINT telegram_monitor_events_pkey,
    ADD COLUMN event_id uuid DEFAULT gen_random_uuid() NOT NULL,
    ADD COLUMN scheduled_for timestamptz,
    ADD CONSTRAINT uq_monitor_event_message UNIQUE (rule_id,message_id),
    ADD CONSTRAINT uq_monitor_event_time UNIQUE (rule_id,scheduled_for)`);
    await q.query(`ALTER TABLE telegram_monitor_events ALTER COLUMN message_id DROP NOT NULL,
    ADD PRIMARY KEY(event_id),
    ADD CONSTRAINT chk_monitor_event_origin CHECK ((message_id IS NULL) <> (scheduled_for IS NULL))`);
  }
  async down(q: QueryRunner): Promise<void> {
    // Never reinterpret timed posts as passive chat rules.
    await q.query(
      "DELETE FROM telegram_monitor_rules r USING telegram_monitor_schedules s WHERE r.id=s.rule_id",
    );
    await q.query("DROP TABLE telegram_monitor_schedules");
    await q.query(`ALTER TABLE telegram_monitor_events DROP CONSTRAINT telegram_monitor_events_pkey, DROP CONSTRAINT uq_monitor_event_message,
    DROP CONSTRAINT uq_monitor_event_time,DROP CONSTRAINT chk_monitor_event_origin,
    DROP COLUMN event_id,DROP COLUMN scheduled_for, ALTER COLUMN message_id SET NOT NULL`);
    await q.query("ALTER TABLE telegram_monitor_events ADD PRIMARY KEY(rule_id,message_id)");
  }
}
