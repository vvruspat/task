import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { member, project, template } from "../../../.storybook/fixtures.js";
import { TemplateLibrary } from "./TemplateLibrary.js";

const meta = {
  title: "Pages/TemplateLibrary",
  component: TemplateLibrary,
  args: {
    members: [member],
    projects: [project],
    feedback: null,
    query: "",
    filteredSkills: [template],
    selectedSkillId: template.id,
    skillCount: 1,
    detail: template,
    busy: false,
    preview: null,
    selectedProjectId: null,
    createOpen: false,
    cloneOpen: false,
    archiveOpen: false,
    setQuery: fn(),
    onSelect: fn(),
    setCreateOpen: fn(),
    setCloneOpen: fn(),
    setArchiveOpen: fn(),
    saveMetadata: fn(async () => {}),
    saveDefinition: fn(async () => {}),
    previewTemplate: fn(async () => {}),
    applyTemplate: fn(async () => {}),
    createTemplate: fn(async () => {}),
    cloneTemplate: fn(async () => {}),
    archiveTemplate: fn(async () => {}),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <TemplateLibrary
        {...args}
        setQuery={(value) => {
          args.setQuery(value);
          update({ query: value });
        }}
        setCreateOpen={(value) => {
          args.setCreateOpen(value);
          update({ createOpen: value });
        }}
        setCloneOpen={(value) => {
          args.setCloneOpen(value);
          update({ cloneOpen: value });
        }}
        setArchiveOpen={(value) => {
          args.setArchiveOpen(value);
          update({ archiveOpen: value });
        }}
      />
    );
  },
} satisfies Meta<typeof TemplateLibrary>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = {
  args: { detail: null, selectedSkillId: null, filteredSkills: [], skillCount: 0 },
};
export const Feedback: Story = {
  args: { feedback: { color: "green", message: "Template saved." } },
};
