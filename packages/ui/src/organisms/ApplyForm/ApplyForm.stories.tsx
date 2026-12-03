import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { member, project, template } from "../../../.storybook/fixtures.js";
import { ApplyForm } from "./ApplyForm.js";

const meta = {
  title: "Organisms/ApplyForm",
  component: ApplyForm,
  args: {
    busy: false,
    detail: template,
    initialProjectId: null,
    members: [member],
    onApply: fn(async () => {}),
    onPreview: fn(async () => {}),
    preview: null,
    projects: [project],
  },
} satisfies Meta<typeof ApplyForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const NoProjects: Story = { args: { projects: [] } };
export const Preview: Story = {
  args: {
    preview: {
      workspaceId: "studio",
      projectId: "app",
      taskSkillId: "release",
      taskSkillVersionId: "version-1",
      taskSkillVersion: 1,
      rootTaskTitle: "Design release",
      subtasks: [{ title: "Review changes", source: "skill", labels: [] }],
    },
  },
};
