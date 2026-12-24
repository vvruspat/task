import type { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTelegramMonitors1783298820000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(
      "ALTER TABLE telegram_chats ADD CONSTRAINT uq_monitor_chat UNIQUE (id,workspace_id)",
    );
    await q.query(`CREATE TABLE telegram_monitors (
   chat_id uuid PRIMARY KEY,
   workspace_id uuid NOT NULL,
   connection_id uuid NOT NULL UNIQUE REFERENCES integration_connections(id) ON DELETE CASCADE,
   enabled_by uuid NOT NULL,
   connected_at timestamptz NOT NULL,
   UNIQUE (chat_id,workspace_id),
   FOREIGN KEY (chat_id,workspace_id) REFERENCES telegram_chats(id,workspace_id) ON DELETE CASCADE,
   FOREIGN KEY (workspace_id,enabled_by) REFERENCES workspace_members(workspace_id,user_id) ON DELETE CASCADE
  )`);
    await q.query(`CREATE TABLE telegram_monitor_projects (
   chat_id uuid NOT NULL,
   workspace_id uuid NOT NULL,
   project_id uuid NOT NULL,
   PRIMARY KEY(chat_id,project_id),
   FOREIGN KEY(chat_id,workspace_id) REFERENCES telegram_monitors(chat_id,workspace_id) ON DELETE CASCADE,
   FOREIGN KEY(project_id,workspace_id) REFERENCES projects(id,workspace_id) ON DELETE CASCADE
  )`);
    await q.query(`CREATE TABLE telegram_monitor_audio (
   message_id uuid PRIMARY KEY REFERENCES telegram_chat_messages(id) ON DELETE CASCADE,
   chat_id uuid NOT NULL REFERENCES telegram_monitors(chat_id) ON DELETE CASCADE,
   thread_id bigint,
   file_name text NOT NULL,
   file_unique_id text NOT NULL,
   created_at timestamptz NOT NULL DEFAULT now(),
   dispatched_at timestamptz,
   UNIQUE NULLS NOT DISTINCT (chat_id, thread_id, file_unique_id)
  )`);
    await q.query(
      "CREATE INDEX idx_monitor_pending ON telegram_monitor_audio(created_at,chat_id) WHERE dispatched_at IS NULL",
    );
    await q.query(
      "CREATE INDEX idx_monitor_replies ON telegram_chat_messages(telegram_chat_id,reply_to_telegram_message_id,created_at) WHERE reply_to_telegram_message_id IS NOT NULL",
    );
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query("DROP INDEX idx_monitor_replies");
    await q.query(
      "DROP TABLE telegram_monitor_audio, telegram_monitor_projects, telegram_monitors",
    );
    await q.query("ALTER TABLE telegram_chats DROP CONSTRAINT uq_monitor_chat");
  }
}
