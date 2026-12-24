import type { MigrationInterface, QueryRunner } from "typeorm";

// The old queue stays dormant for rollback. Never reinterpret its consent or its contents as a rule.
export class CreateTelegramMonitorRules1783298880000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE telegram_monitor_rules (
   id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   chat_id uuid NOT NULL,
   workspace_id uuid NOT NULL,
   author_id uuid NOT NULL,
   thread_id bigint,
   source_message_id bigint NOT NULL,
   instruction text NOT NULL CHECK (length(instruction) BETWEEN 1 AND 1000),
   literal text,
   UNIQUE(chat_id,source_message_id),
   FOREIGN KEY(chat_id,workspace_id) REFERENCES telegram_monitors(chat_id,workspace_id) ON DELETE CASCADE,
   FOREIGN KEY(workspace_id,author_id) REFERENCES workspace_members(workspace_id,user_id) ON DELETE CASCADE
  )`);
    await q.query(`CREATE TABLE telegram_monitor_events (
    rule_id integer NOT NULL REFERENCES telegram_monitor_rules(id) ON DELETE CASCADE,
    message_id uuid NOT NULL REFERENCES telegram_chat_messages(id) ON DELETE CASCADE,
    attachment text,
    created_at timestamptz NOT NULL DEFAULT now(),
    batch_id uuid,
    batch_position integer CHECK (batch_position BETWEEN 0 AND 19),
    claimed_at timestamptz,
    finished_at timestamptz,
    PRIMARY KEY(rule_id,message_id)
  )`);
    await q.query(
      "CREATE INDEX idx_monitor_events_pending ON telegram_monitor_events(created_at,rule_id) WHERE finished_at IS NULL",
    );
    await q.query(
      "CREATE INDEX idx_monitor_events_batch ON telegram_monitor_events(batch_id) WHERE batch_id IS NOT NULL",
    );
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query("DROP TABLE telegram_monitor_events, telegram_monitor_rules");
  }
}
