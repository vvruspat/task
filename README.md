# tAsk

tAsk is a bot-first task tracker for music and creative work. The primary interface is a
Telegram bot with an LLM agent and MCP tools; the web app provides operational views for projects,
tasks, templates, agent history, and workspace settings.

## Docs

- [Docs index](./docs/README.md)
- [Implementation roadmap](./docs/implementation-roadmap.md)
- [Product model](./docs/product-model.md)
- [Technical architecture](./docs/technical-architecture.md)
- [Data model](./docs/data-model.md)
- [Agent and MCP design](./docs/agent-mcp-design.md)
- [Hermes monitoring architecture and pilot setup](./docs/hermes-monitoring.md)

## Repository Layout

```text
apps/api          NestJS backend and OpenAPI contract
apps/web          Next.js App Router, React and TypeScript
apps/tg-bot       Telegram bot runtime
apps/mcp-server   MCP tool server
packages/api-client
packages/config
packages/domain
packages/integration-sdk
packages/integration-telegram
packages/ui
```

## UI kit and Storybook

The web app uses `@task/ui` for its components, layout and styles. The kit follows Atomic Design.
Atoms include status indicators and badges. Molecules include form fields and search pickers.
Organisms compose interactions such as the task editor and file uploads. Templates arrange the
board, matrix and workspace shell. Pages compose those parts for a product screen.
Routing, network requests and cache updates live in `apps/web`.

Run `npm ci` once and `npm run storybook` from the monorepo root. The catalog opens on port 6006.
Examples use local fixtures and support English, Russian, light and dark themes.
To verify the catalog locally, run:

```bash
npm run build-storybook
npx playwright install chromium
npm run test:storybook -w @task/ui
```

Before adding a component, search the catalog and run DeSlop MCP's `find-similar` on a related
implementation. Review its `duplicates` results after refactoring. Extend an existing component
when the interaction and accessibility behavior are shared. For Codex, install DeSlop
(`brew install nimblesite/tap/deslop` on macOS) and register the workspace server with
`codex mcp add deslop -- deslop-mcp --root .`. Start Codex from the repository root. Live queries use the index served by
`deslop-lsp` for the same checkout (for example, open it in a Deslop-enabled editor).
For a standalone snapshot, run `deslop packages/ui/src`.
See the [DeSlop MCP setup](https://deslop.live/docs/ai-integration/).

## Local Checks

Use `.env.example` as the complete environment variable reference. App-specific templates live in
`apps/api`, `apps/web`, `apps/tg-bot`, and `apps/mcp-server`; copy the relevant template into your
runtime environment when running a service separately.

```bash
npm install
npm run lint
npm run build
npm run test
```

## Production Images

The current Coolify resources use raw Dockerfile builds, whose build context does not contain the
repository checkout. Their inline Dockerfiles must match the corresponding source-of-truth file:

- API: `/deploy/api.Dockerfile`
- Telegram bot: `/deploy/bot.Dockerfile`
- Web: `/deploy/web.Dockerfile`

Enable **Advanced → Include Source Commit in Build** for every resource. The Dockerfiles require
Coolify's `SOURCE_COMMIT` build argument, fetch that exact SHA, and make the source layer change on
every deployment. Do not replace that fetch with a branch-only `git clone`: Docker can reuse the
clone layer and produce a healthy container with stale application code.

Automatic pushes to `main` use Coolify's **General → Build → Watch Paths**. Each resource watches
its own Dockerfile, its workspace, transitive workspaces from the Dockerfile's Turbo build filter,
and their shared TypeScript configs. For example, `packages/ui` selects web,
`packages/integration-telegram` selects API and bot, and `packages/api-client` selects all three.
The images install from the same root npm manifest and lockfile, so changes to either select all
three. Storybook-only changes, tests, and changes under `docs/` or `graphify-out/` skip deployment.

The desired lists are in `deploy/coolify-watch-paths.json`. After changing workspace dependencies,
build filters, or TypeScript config inheritance, run `node deploy/watch-paths.mjs --write`.
CI checks the generated lists. If a list changes, apply it to the corresponding Coolify resource
before merging, one pattern per line. For example, `jq -r '.web[]' deploy/coolify-watch-paths.json`
prints the list for `task-web`. Manual deployments still work independently of these filters.

The API accepts task file uploads when `ATTACHMENT_STORAGE_ROOT` points to a writable persistent
directory. In Coolify, mount persistent storage at that exact path (for example
`/var/lib/task/attachments`); otherwise local file downloads and pending Google Drive exports are
lost when the API container is replaced.

When API DTOs change, regenerate and check the OpenAPI/API client contract:

```bash
npm run check:generated
```

## Google Drive Connection Recovery

Google Drive uses offline OAuth access and an encrypted refresh token. For a long-lived deployment,
set the Google Auth Platform audience publishing status to **In production**. External applications
in **Testing** receive refresh tokens that expire after seven days for Drive scopes. Publishing
removes that testing limit; tokens can still be revoked by the user or invalidated by Google.
See [Google's token expiration rules](https://developers.google.com/identity/protocols/oauth2#expiration).

The integration requests `drive.file` and `drive.metadata.readonly` to export attachments and
discover files added outside tAsk. The metadata scope is restricted; public deployments must meet
Google's applicable verification requirements. See
[Drive scope requirements](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).

If authorization expires, use **Settings → Integrations → Google Drive → Reconnect** with the same
Google account. Folder assignments and the connection ID are preserved. After successful consent,
tAsk retries deliveries blocked by authorization and creates export deliveries for attachments
missed while the connection was unavailable. Completed deliveries and unrelated failures are retained.

Run the recovery regression suite against a dedicated disposable PostgreSQL database:

```bash
npm run build --workspace @task/api
GOOGLE_DRIVE_TEST_DATABASE_URL=postgresql://postgres:task-test@localhost:5432/task_drive_test \
  node --test apps/api/dist/integrations/google-drive-reconnect.integration.test.js
```

The suite applies the application's migrations and creates test fixtures. CI runs it in an ephemeral
PostgreSQL service; do not point it at a live application database.

## Email Invitations

Workspace owners and admins can invite people from the workspace settings screen. Configure the
API with `BREVO_API_KEY`, `BREVO_TEMPLATE_ID`, and the public `WEB_APP_URL`; see
`apps/api/.env.example`. The active Brevo template must define its sender and subject and use the
`username`, `workspace_name`, and `link` parameters. The recipient must accept the one-time link
while the current application user has the invited email address.

The Brevo Developer CLI manages OAuth applications, while this server-to-server delivery path uses
a Brevo API key as recommended for direct integrations. You can verify the active CLI account and
the current OAuth scope catalog without exposing credentials:

```bash
brevo whoami --json
brevo app available-scopes --json
```

## Telegram Chat Connection

Send `/connect` without a token in a Telegram chat to receive a short-lived browser login button.
After tAsk authentication, an already connected chat keeps its current workspace and only links the
sender's stable `telegram_id`. A workspace selector is shown only when the chat is not connected;
then it lists Telegram-enabled workspaces that the signed-in owner or administrator can manage.

The public `WEB_APP_URL` must use HTTPS and its domain must be linked to the bot in BotFather. The
older one-time `/connect <token>` command generated in integration settings remains supported.
Both flows expire after ten minutes, cannot be replayed, and cannot move a Telegram identity that is
already linked to another tAsk user.

## Project State

`graphify-out/` is committed project state. After code or docs changes, update it before committing:

```bash
graphify update . --force
```
