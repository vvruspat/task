import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddSavedViewDefaults1783298760000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE saved_view_defaults (
      workspace_id uuid NOT NULL,
      user_id uuid NOT NULL,
      project_id uuid,
      view_id uuid NOT NULL REFERENCES saved_views (id) ON DELETE CASCADE,
      UNIQUE NULLS NOT DISTINCT (workspace_id, user_id, project_id),
      FOREIGN KEY (workspace_id, user_id) REFERENCES workspace_members (workspace_id, user_id) ON DELETE CASCADE,
      FOREIGN KEY (project_id, workspace_id) REFERENCES projects (id, workspace_id) ON DELETE CASCADE
    )`);
    await queryRunner.query(
      "CREATE INDEX idx_saved_view_defaults_view ON saved_view_defaults (view_id)",
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DROP TABLE saved_view_defaults");
  }
}
