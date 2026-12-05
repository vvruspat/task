import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddProjectDepartures1783298700000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE pending_upload_deletions (storage_key text PRIMARY KEY, retry_at timestamptz NOT NULL DEFAULT now())`,
    );
    await queryRunner.query(`CREATE TABLE project_departures (
      workspace_id uuid NOT NULL,
      user_id uuid NOT NULL,
      project_id uuid NOT NULL,
      PRIMARY KEY (workspace_id, user_id, project_id),
      FOREIGN KEY (workspace_id, user_id) REFERENCES workspace_members (workspace_id, user_id) ON DELETE CASCADE,
      FOREIGN KEY (project_id, workspace_id) REFERENCES projects (id, workspace_id) ON DELETE CASCADE
    )`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DROP TABLE project_departures");
    await queryRunner.query("DROP TABLE pending_upload_deletions");
  }
}
