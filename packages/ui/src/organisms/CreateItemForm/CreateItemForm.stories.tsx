import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { member, project, status } from "../../../.storybook/fixtures.js";
import { CreateItemForm } from "./CreateItemForm.js";

const meta = {
  title: "Organisms/CreateItemForm",
  component: CreateItemForm,
  args: {
    open: true,
    kind: "task",
    title: "",
    description: "",
    contextError: null,
    error: null,
    resolvedStatusValue: "todo",
    selectedStatus: status,
    statusOptions: [status],
    projectValue: project.id,
    projects: [project],
    assigneeValue: "none",
    members: [member],
    componentPicker: { value: null, options: ["Web", "Audio"], onChange: fn() },
    labels: [],
    workspaceLabels: ["design", "review"],
    submitting: false,
    submit: fn((event) => event.preventDefault()),
    setOpen: fn(),
    setKind: fn(),
    setTitle: fn(),
    setDescription: fn(),
    setStatusValue: fn(),
    changeProject: fn(),
    setAssigneeValue: fn(),
    setLabels: fn(),
  },
  render: function Interactive(args) {
    const [, update] = useArgs();
    return (
      <CreateItemForm
        {...args}
        componentPicker={
          args.componentPicker && {
            ...args.componentPicker,
            onChange: (value) => {
              if (args.componentPicker) {
                args.componentPicker.onChange(value);
                update({ componentPicker: { ...args.componentPicker, value } });
              }
            },
          }
        }
        setKind={(value) => {
          args.setKind(value);
          update({ kind: value });
        }}
        setTitle={(value) => {
          args.setTitle(value);
          update({ title: value });
        }}
        setDescription={(value) => {
          args.setDescription(value);
          update({ description: value });
        }}
        changeProject={(value) => {
          args.changeProject(value);
          update({ projectValue: value });
        }}
        setAssigneeValue={(value) => {
          args.setAssigneeValue(value);
          update({ assigneeValue: value });
        }}
        setLabels={(value) => {
          args.setLabels(value);
          update({ labels: value });
        }}
        setStatusValue={(value) => {
          args.setStatusValue(value);
          update({ resolvedStatusValue: value });
        }}
      />
    );
  },
} satisfies Meta<typeof CreateItemForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Project: Story = { args: { kind: "project" } };
export const Template: Story = { args: { kind: "skill" } };
export const Saving: Story = { args: { submitting: true, title: "Review navigation" } };
