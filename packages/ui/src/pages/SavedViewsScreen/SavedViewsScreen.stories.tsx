import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { bootstrap, project, task, view } from "../../../.storybook/fixtures.js";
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
    setPreviewTaskId: fn(),
    setCreateOpen: fn(),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <SavedViewsScreen
        {...args}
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
