import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Checkbox,
  Progress,
  Radio,
  Select,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  TextArea,
  TextField,
} from "../../index.js";

const meta = { title: "Atoms/Radix/Inputs" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const TextFieldExample: Story = {
  name: "TextField",
  render: () => (
    <TextField.Root aria-label="Search projects" placeholder="Search projects">
      <TextField.Slot>⌕</TextField.Slot>
    </TextField.Root>
  ),
};
export const TextAreaExample: Story = {
  name: "TextArea",
  render: () => <TextArea aria-label="Description" placeholder="Task description" />,
};
export const CheckboxExample: Story = {
  name: "Checkbox",
  render: () => <Checkbox aria-label="Completed" defaultChecked />,
};
export const SwitchExample: Story = {
  name: "Switch",
  render: () => <Switch aria-label="Show subtasks" defaultChecked />,
};
export const RadioExample: Story = {
  name: "Radio",
  render: () => (
    <Radio name="priority" value="normal" aria-label="Normal priority" defaultChecked />
  ),
};
export const SliderExample: Story = {
  name: "Slider",
  render: () => <Slider aria-label="Progress" defaultValue={[40]} />,
};
export const SelectExample: Story = {
  name: "Select",
  render: () => (
    <Select.Root defaultValue="board">
      <Select.Trigger aria-label="Layout" />
      <Select.Content>
        <Select.Item value="board">Board</Select.Item>
        <Select.Item value="list">List</Select.Item>
      </Select.Content>
    </Select.Root>
  ),
};
export const ProgressExample: Story = {
  name: "Progress",
  render: () => <Progress value={65} aria-label="Uploading" />,
};
export const SkeletonExample: Story = {
  name: "Skeleton",
  render: () => <Skeleton width="160px" height="24px" />,
};
export const SpinnerExample: Story = { name: "Spinner", render: () => <Spinner /> };
