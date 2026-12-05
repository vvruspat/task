import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProjectCard } from "./ProjectCard.js";

const meta = {
  title: "Organisms/ProjectCard",
  component: ProjectCard,
  args: {
    link: (content) => (
      <a href="#project" className="project-card">
        {content}
      </a>
    ),
    settingsLink: (
      <a href="#settings" aria-label="Settings for Web app">
        Settings
      </a>
    ),
    title: "Web app",
    status: "Active",
    description: "Review **navigation** and keyboard shortcuts.",
    emptyDescription: "No description",
    updated: "Updated today",
  },
} satisfies Meta<typeof ProjectCard>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const NoDescription: Story = { args: { description: null } };
