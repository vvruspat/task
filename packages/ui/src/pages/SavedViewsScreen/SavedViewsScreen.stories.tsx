import type { Meta, StoryObj } from "@storybook/react-vite";
import type { SavedView } from "@task/api-client";
import { type ComponentProps, type ReactNode, useState } from "react";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import {
  albumTasks,
  albumView,
  albumViews,
  albumWorkspace,
} from "../../../.storybook/album-production.js";
import { bootstrap, project, task, view } from "../../../.storybook/fixtures.js";
import { useI18n } from "../../i18n/i18n.js";
import { DetailsDrawer } from "../../templates/DetailsDrawer/DetailsDrawer.js";
import {
  WorkspaceNavigation,
  type WorkspacePage,
} from "../../templates/WorkspaceNavigation/WorkspaceNavigation.js";
import shell from "../../templates/WorkspaceNavigation/WorkspaceNavigation.stories.js";
import {
  activeViewFilters,
  buildSubtaskMatrix,
  filterTaskHierarchy,
  matchesFilters,
  resolveProjectStatusId,
  type SavedViewDraft,
  sortTasks,
} from "../../views/index.js";
import { TaskDetailsScreen, type TaskMutation } from "../TaskDetailsScreen/TaskDetailsScreen.js";
import details from "../TaskDetailsScreen/TaskDetailsScreen.stories.js";
import { SavedViewsScreen } from "./SavedViewsScreen.js";

const meta = {
  title: "Pages/SavedViewsScreen",
  component: SavedViewsScreen,
  args: {
    data: bootstrap,
    selected: view,
    draft: view,
    canManageSelected: true,
    hasChanges: false,
    saving: false,
    saveAsOpen: false,
    mutationError: null,
    groupChoices: { title: [], component: [], label: [] },
    matrix: null,
    visibleTasks: [{ ...task, projectKey: project.key, projectTitle: project.title }],
    movingTaskId: null,
    createOpen: false,
    drawer: null,
    renderIssueLink: (item) => (
      <a href={"#" + item.id}>
        {item.projectKey}-{item.number}
      </a>
    ),
    createView: fn(async () => true),
    moveBoardTask: fn(async () => {}),
    updateCardTask: fn(async () => {}),
    setDraft: fn(),
    saveView: fn(),
    setSaveAsOpen: fn(),
    deleteView: fn(),
    setDefaultView: fn(),
    setPreviewTaskId: fn(),
    setCreateOpen: fn(),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <SavedViewsScreen
        {...args}
        setDefaultView={() => {
          args.setDefaultView();
          if (args.selected) update({ selected: { ...args.selected, isDefault: true } });
        }}
        setDraft={(value) => {
          args.setDraft(value);
          update({ draft: value });
        }}
        setCreateOpen={(value) => {
          args.setCreateOpen(value);
          update({ createOpen: value });
        }}
        setSaveAsOpen={(value) => {
          args.setSaveAsOpen(value);
          update({ saveAsOpen: value });
        }}
      />
    );
  },
} satisfies Meta<typeof SavedViewsScreen>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = {
  args: { data: { ...bootstrap, views: [] }, selected: undefined, draft: null },
};
export const Board: Story = { args: { draft: { ...view, layout: "board" } } };
export const Matrix: Story = {
  args: {
    draft: { ...view, layout: "matrix" },
    matrix: { columns: [], groups: [], choices: { title: [], component: [], label: [] } },
  },
};
export const ReadOnly: Story = {
  args: { canManageSelected: false, selected: { ...view, visibility: "workspace" } },
};

const pageStories: Record<WorkspacePage, string> = {
  agent: "pages-chatworkspace--default",
  "agent-history": "pages-chatworkspace--default",
  kanban: "templates-taskboard--grouped",
  notifications: "pages-notificationfeed--default",
  projects: "organisms-projectcard--default",
  settings: "pages-profileform--default",
  "settings/members": "organisms-membertable--default",
  "settings/profile": "pages-profileform--default",
  "settings/integrations": "pages-integrationcatalog--default",
  templates: "pages-templatelibrary--default",
  views: "pages-savedviewsscreen--album-production",
};
function AlbumPreview({
  args,
  appearance,
}: Readonly<{
  args: ComponentProps<typeof SavedViewsScreen>;
  appearance: "light" | "dark";
}>): ReactNode {
  const { t, locale } = useI18n();
  const [tasks, setTasks] = useState(albumTasks);
  const [views, setViews] = useState(albumViews);
  const [selectedViewId, selectView] = useState(albumView.id);
  const saved = views.find((item) => item.id === selectedViewId);
  const [draft, setDraft] = useState<SavedViewDraft>(albumView);
  const [selectedId, select] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);
  const [create, setCreate] = useState(false);
  const [saveAs, setSaveAs] = useState(false);
  const [settings, setSettings] = useState(false);
  const data = albumWorkspace(tasks, views);
  function openView(item: SavedView): void {
    selectView(item.id);
    setDraft(item);
  }
  function storyHref(id: string): string {
    return (
      "./?" +
      new URLSearchParams({
        path: "/story/" + id,
        globals: "appearance:" + appearance + ";locale:" + locale,
      }).toString()
    );
  }
  function navigate(href: string): void {
    const item = views.find((candidate) => href === "#" + candidate.slug);
    if (item) openView(item);
    else if (!href.startsWith("#")) window.open(href, "_top");
  }
  const filters = activeViewFilters(draft);
  const matching = filterTaskHierarchy(tasks, (item) => matchesFilters(item, filters, data));
  const visible = sortTasks(
    matching.filter(
      (item) =>
        draft.layout === "matrix" || draft.settings.showSubtasks || item.parentTaskId == null,
    ),
    draft.settings,
    data,
  );
  const matrix = buildSubtaskMatrix(visible, draft.settings);
  const selected = tasks.find((item) => item.id === selectedId);
  function updateTask(id: string, mutation: TaskMutation): void {
    const { operation, ...values } = mutation;
    setTasks((current) =>
      current.map((item) =>
        item.id !== id
          ? item
          : {
              ...item,
              ...values,
              ...(operation === "details" && mutation.labels
                ? { metadata: { ...item.metadata, labels: mutation.labels } }
                : {}),
            },
      ),
    );
  }
  async function createView(input: SavedViewDraft): Promise<boolean> {
    const id = crypto.randomUUID();
    const created: SavedView = { ...albumView, ...input, id, slug: id };
    setViews((current) => [...current, created]);
    openView(created);
    setSaveAs(false);
    setCreate(false);
    return true;
  }
  return (
    <WorkspaceNavigation
      {...shell.args}
      workspaceData={data}
      notificationUnreadCount={0}
      selectedViewId={saved?.id}
      routeViewSlug={saved?.slug}
      Link={({ href, children, ...rest }) => (
        <a
          {...rest}
          href={href}
          target={href.startsWith("#") ? undefined : "_top"}
          onClick={(event) => {
            if (href.startsWith("#")) {
              event.preventDefault();
              navigate(href);
            }
          }}
        >
          {children}
        </a>
      )}
      navigate={navigate}
      getPageHref={(page) => (page === "views" ? "#views" : storyHref(pageStories[page]))}
      settingsOpen={settings}
      setSettingsOpen={setSettings}
      setCreateViewOpen={setCreate}
      setCreateOpen={(open) => {
        if (open) navigate(storyHref("organisms-createitemform--default"));
      }}
      sidebarCompact={compact}
      toggleSidebar={() => setCompact(!compact)}
      breadcrumbs={[{ label: t("nav.savedViews"), href: "#views" }, { label: draft.name }]}
    >
      <SavedViewsScreen
        {...args}
        data={data}
        selected={saved}
        draft={draft}
        setDraft={setDraft}
        createOpen={create}
        setCreateOpen={setCreate}
        saveAsOpen={saveAs}
        setSaveAsOpen={setSaveAs}
        hasChanges={draft !== saved}
        saveView={() => {
          if (!saved) return;
          const next = { ...saved, ...draft };
          setViews((current) => current.map((item) => (item.id === next.id ? next : item)));
          openView(next);
        }}
        deleteView={() => {
          if (!saved) return;
          const remaining = views.filter((item) => item.id !== saved.id);
          setViews(remaining);
          if (remaining[0]) openView(remaining[0]);
        }}
        createView={createView}
        matrix={draft.layout === "matrix" ? matrix : null}
        groupChoices={matrix.choices}
        visibleTasks={visible}
        previewTaskId={selected?.id ?? null}
        setPreviewTaskId={select}
        updateCardTask={async (item, change) => updateTask(item.id, change)}
        moveBoardTask={async (item, key) => {
          const statusId = resolveProjectStatusId(item.projectId, key, data.statuses);
          if (statusId !== undefined) updateTask(item.id, { operation: "status", statusId });
        }}
        renderIssueLink={(item) => (
          <button type="button" className="task-key" onClick={() => select(item.id)}>
            {item.projectKey}-{item.number}
          </button>
        )}
        drawer={
          selected && (
            <DetailsDrawer
              open
              title={selected.projectKey + "-" + selected.number}
              description={t("views.taskPreview")}
              closeLabel={t("views.closeTask")}
              onClose={() => select(null)}
            >
              {(portal) => (
                <TaskDetailsScreen
                  {...details.args}
                  currentTask={selected}
                  identifier={selected.projectKey + "-" + selected.number}
                  portalContainer={portal}
                  data={data}
                  mutate={async (change) => updateTask(selected.id, change)}
                />
              )}
            </DetailsDrawer>
          )
        }
      />
    </WorkspaceNavigation>
  );
}
export const AlbumProduction: Story = {
  parameters: { layout: "fullscreen" },
  render: (args, context) => (
    <AlbumPreview
      args={args}
      appearance={context.globals["appearance"] === "dark" ? "dark" : "light"}
    />
  ),
};
