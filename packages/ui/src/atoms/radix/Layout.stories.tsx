import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AspectRatio,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Container,
  Flex,
  Grid,
  Heading,
  Inset,
  Portal,
  Reset,
  ScrollArea,
  Section,
  Separator,
  Slot,
  Slottable,
  Text,
  Theme,
  ThemePanel,
} from "../../index.js";

const meta = { title: "Atoms/Radix/Layout" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const FlexExample: Story = {
  name: "Flex",
  render: () => (
    <Flex gap="3" align="center">
      <Avatar fallback="AS" />
      <Text>Alex</Text>
    </Flex>
  ),
};
export const GridExample: Story = {
  name: "Grid",
  render: () => (
    <Grid columns="2" gap="3">
      <Card>Backlog</Card>
      <Card>In progress</Card>
    </Grid>
  ),
};
export const CardExample: Story = { name: "Card", render: () => <Card>Project overview</Card> };
export const BoxExample: Story = {
  name: "Box",
  render: () => (
    <Box p="4">
      <Text>Workspace</Text>
    </Box>
  ),
};
export const SeparatorExample: Story = {
  name: "Separator",
  render: () => (
    <Flex direction="column" gap="2">
      <Text>Projects</Text>
      <Separator size="4" />
      <Text>Tasks</Text>
    </Flex>
  ),
};
export const ContainerExample: Story = {
  name: "Container",
  render: () => (
    <Container size="1">
      <Card>Project settings</Card>
    </Container>
  ),
};
export const SectionExample: Story = {
  name: "Section",
  render: () => (
    <Section size="1">
      <Heading>Activity</Heading>
    </Section>
  ),
};
export const InsetExample: Story = {
  name: "Inset",
  render: () => (
    <Card>
      <Inset>
        <Box p="4">Attachment preview</Box>
      </Inset>
    </Card>
  ),
};
export const AspectRatioExample: Story = {
  name: "AspectRatio",
  render: () => (
    <Box width="240px">
      <AspectRatio ratio={16 / 9}>
        <Card>Attachment preview</Card>
      </AspectRatio>
    </Box>
  ),
};
export const ScrollAreaExample: Story = {
  name: "ScrollArea",
  render: () => (
    <ScrollArea style={{ height: 100, width: 220 }}>
      <Flex direction="column" gap="2">
        {[
          "Navigation",
          "Sidebar",
          "Task editor",
          "Toolbar",
          "Members",
          "Integrations",
          "Templates",
          "Board",
          "Filters",
          "Status",
          "Activity",
          "Attachments",
        ].map((title) => (
          <Text key={title}>{title}</Text>
        ))}
      </Flex>
    </ScrollArea>
  ),
};
export const ThemeExample: Story = {
  name: "Theme",
  render: () => (
    <Theme accentColor="teal">
      <Button>Save changes</Button>
    </Theme>
  ),
};
export const ThemePanelExample: Story = { name: "ThemePanel", render: () => <ThemePanel /> };
export const CompositionExample: Story = {
  name: "Composition",
  render: () => (
    <Reset>
      <Slot>
        <button type="button">
          <Slottable>New task</Slottable>
        </button>
      </Slot>
    </Reset>
  ),
};
export const PortalExample: Story = {
  name: "Portal",
  render: () => (
    <Portal>
      <Badge>Portal content</Badge>
    </Portal>
  ),
};
