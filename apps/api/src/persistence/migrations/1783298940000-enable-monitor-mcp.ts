import type { MigrationInterface, QueryRunner } from "typeorm";

export class EnableMonitorMcp1783298940000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE telegram_monitor_rules
    ADD COLUMN automation boolean NOT NULL DEFAULT false,
    ADD COLUMN allowed_tools text[],
    ADD COLUMN allowed_writes text[],
    ADD COLUMN allow_reply boolean NOT NULL DEFAULT false,
    ADD COLUMN project_scope uuid[]`);
    await q.query(`ALTER TABLE telegram_monitor_events
    ADD COLUMN token_hash text,
    ADD COLUMN write_started_at timestamptz`);
    await q.query(
      "CREATE UNIQUE INDEX idx_monitor_token ON telegram_monitor_events(token_hash) WHERE token_hash IS NOT NULL",
    );
    // Keep the receipt even after a rule is removed. Never store arguments, credentials or results here.
    await q.query(`CREATE TABLE telegram_monitor_mcp_calls (
    id uuid PRIMARY KEY,
    workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    author_id uuid NOT NULL,
    rule_id integer NOT NULL,
    batch_id uuid NOT NULL,
    tool_name text NOT NULL,
    mutation boolean NOT NULL,
    argument_hash text NOT NULL,
    status text NOT NULL DEFAULT 'started' CHECK (status IN ('started','success','error','pending')),
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz
  )`);
    await q.query("CREATE INDEX idx_monitor_calls_batch ON telegram_monitor_mcp_calls(batch_id)");
    await q.query(
      "CREATE UNIQUE INDEX idx_monitor_write_once ON telegram_monitor_mcp_calls(batch_id,tool_name,argument_hash) WHERE mutation",
    );
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query("DROP TABLE telegram_monitor_mcp_calls");
    await q.query(
      "ALTER TABLE telegram_monitor_events DROP COLUMN token_hash, DROP COLUMN write_started_at",
    );
    await q.query(
      "ALTER TABLE telegram_monitor_rules DROP COLUMN automation, DROP COLUMN allowed_tools, DROP COLUMN allowed_writes, DROP COLUMN allow_reply, DROP COLUMN project_scope",
    );
  }
}
