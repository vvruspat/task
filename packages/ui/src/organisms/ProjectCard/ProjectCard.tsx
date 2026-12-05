import { Badge } from "@radix-ui/themes";
import type { ReactNode } from "react";
import { MarkdownContent } from "../../molecules/MarkdownContent/MarkdownContent.js";
export function ProjectCard({
  link,
  settingsLink,
  title,
  status,
  description,
  emptyDescription,
  updated,
}: Readonly<{
  link: (content: ReactNode) => ReactNode;
  settingsLink?: ReactNode;
  title: string;
  status: string;
  description: string | null;
  emptyDescription: string;
  updated: string;
}>): ReactNode {
  return (
    <article className="project-card-container">
      {link(
        <>
          <div>
            <span className="cover">{title.slice(0, 1)}</span>
            <Badge color="orange">{status}</Badge>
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
      )}
      {settingsLink && <div className="project-card-settings">{settingsLink}</div>}
    </article>
  );
}
