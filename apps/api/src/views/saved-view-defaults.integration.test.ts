import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { createApiDataSource } from "../data-source.js";
import { ApiDataSourceProvider } from "../database/database.module.js";
import {
  UserEntity,
  WorkspaceEntity,
  WorkspaceMemberEntity,
} from "../persistence/entities/index.js";
import { buildDefaultProjectView } from "../projects/default-project-view.js";
import { TypeOrmProjectReadStore } from "../projects/typeorm-project-read.store.js";
import { TypeOrmViewsStore } from "./typeorm-views.store.js";

const databaseUrl = process.env["SAVED_VIEW_TEST_DATABASE_URL"];

test("persists one personal default per scope, respecting visibility, edits and deletion", {
  skip: databaseUrl === undefined,
}, async (t) => {
  if (databaseUrl === undefined) throw new Error("A dedicated test database is required.");
  const db = createApiDataSource({ url: databaseUrl });
  await db.initialize();
  try {
    await db.runMigrations();
    const provider = new ApiDataSourceProvider();
    t.mock.method(provider, "getDataSource", () => db);
    const store = new TypeOrmViewsStore(provider);
    const users = db.getRepository(UserEntity);
    const owner = await users.save(new UserEntity());
    const member = await users.save(new UserEntity());
    const workspaces = db.getRepository(WorkspaceEntity);
    const space = await workspaces.save(
      workspaces.create({ name: "Defaults", slug: `defaults-${randomUUID()}` }),
    );
    try {
      await db.getRepository(WorkspaceMemberEntity).insert([
        { workspaceId: space.id, userId: owner.id, role: "owner" },
        { workspaceId: space.id, userId: member.id, role: "member" },
      ]);
      const project = await new TypeOrmProjectReadStore(provider).createForWorkspace(
        space.id,
        owner.id,
        { title: "Album" },
      );
      assert.equal(project.status, "created");
      const scoped = buildDefaultProjectView(project.project.id, "Album");
      const first = await store.create(space.id, owner.id, {
        ...scoped,
        name: "Board",
        visibility: "workspace",
      });
      const second = await store.create(space.id, owner.id, {
        ...scoped,
        name: "Matrix",
        visibility: "workspace",
        projectId: null,
        layout: "matrix",
      });
      assert.equal(first.status, "ok");
      assert.equal(second.status, "ok");
      const myViews = await store.list(space.id, member.id);
      const inbox = myViews?.find((view) => view.system);
      assert.ok(inbox);
      const defaults = async (userId: string): Promise<string[]> =>
        ((await store.list(space.id, userId)) ?? [])
          .filter((v) => v.isDefault)
          .map((v) => v.id)
          .sort();
      assert.equal((await store.setDefault(space.id, inbox.id, owner.id)).status, "view_not_found");
      assert.equal(
        (await store.setDefault(space.id, first.view.id, randomUUID())).status,
        "workspace_not_found",
      );
      await store.setDefault(space.id, inbox.id, member.id);
      const writes = await Promise.all(
        [first, second].map((v) => store.setDefault(space.id, v.view.id, member.id)),
      );
      assert.ok(writes.every((v) => v.status === "ok"));
      assert.equal((await defaults(member.id)).length, 2);
      await store.setDefault(space.id, second.view.id, member.id);
      assert.deepEqual(await defaults(member.id), [inbox.id, second.view.id].sort());
      assert.deepEqual(await defaults(owner.id), []);
      await store.setDefault(space.id, second.view.id, owner.id);
      const renamed = await store.update(space.id, second.view.id, owner.id, { name: "Tracks" });
      assert.equal(renamed.status, "ok");
      assert.equal(renamed.view.isDefault, true);
      await store.update(space.id, second.view.id, owner.id, { visibility: "private" });
      assert.deepEqual(await defaults(member.id), [inbox.id]);
      await store.update(space.id, second.view.id, owner.id, {
        settings: { ...scoped.settings, filters: [] },
      });
      assert.deepEqual(await defaults(owner.id), []);
      await store.setDefault(space.id, second.view.id, owner.id);
      await store.delete(space.id, second.view.id, owner.id);
      assert.deepEqual(await defaults(owner.id), []);
    } finally {
      await workspaces.delete(space.id);
      await users.delete([owner.id, member.id]);
    }
  } finally {
    await db.destroy();
  }
});
