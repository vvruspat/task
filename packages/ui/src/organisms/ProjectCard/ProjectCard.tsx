import { Badge } from "@radix-ui/themes";
import type { ReactNode } from "react";
import { MarkdownContent } from "../../molecules/MarkdownContent/MarkdownContent.js";
export function ProjectCard({
  link,
  title,
  status,
  description,
  emptyDescription,
  updated,
}: Readonly<{
  link: (content: ReactNode) => ReactNode;
  title: string;
  status: string;
  description: string | null;
  emptyDescription: string;
  updated: string;
}>): ReactNode {
  return link(
    <>
      <div>
        <span className="cover">{title.slice(0, 1)}</span>
        <Badge color="indigo">{status}</Badge>
      </div>
      <h2>{title}</h2>
      {description === null ? (
        <p>{emptyDescription}</p>
      ) : (
        <MarkdownContent
          className="project-card-description"
          renderLinks={false}
          value={description}
        />
      )}
      <small>{updated}</small>
    </>,
  );
}
