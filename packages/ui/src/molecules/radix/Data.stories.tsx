import type { Meta, StoryObj } from "@storybook/react-vite";
import { Callout, DataList, Table } from "../../index.js";

const meta = { title: "Molecules/Radix/Data" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const CalloutExample: Story = {
  name: "Callout",
  render: () => (
    <Callout.Root>
      <Callout.Text>Changes saved</Callout.Text>
    </Callout.Root>
  ),
};
export const DataListExample: Story = {
  name: "DataList",
  render: () => (
    <DataList.Root>
      <DataList.Item>
        <DataList.Label>Status</DataList.Label>
        <DataList.Value>In progress</DataList.Value>
      </DataList.Item>
    </DataList.Root>
  ),
};
export const TableExample: Story = {
  name: "Table",
  render: () => (
    <Table.Root>
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeaderCell>Issue</Table.ColumnHeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <Table.RowHeaderCell>Review navigation</Table.RowHeaderCell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  ),
};
