"use client";
import type { ReactNode } from "react";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export type MarkdownContentProps = Readonly<{
  className?: string;
  renderLinks?: boolean;
  value: string | null | undefined;
}>;

const plainLinkComponents: Components = {
  a: ({ children }) => <>{children}</>,
};

export function MarkdownContent({
  className,
  renderLinks = true,
  value,
}: MarkdownContentProps): ReactNode {
  const classes =
    className === undefined ? "rt-MarkdownContent" : `rt-MarkdownContent ${className}`;
  return (
    <div className={classes}>
      <ReactMarkdown
        components={renderLinks ? undefined : plainLinkComponents}
        remarkPlugins={[remarkGfm]}
        skipHtml
      >
        {value ?? ""}
      </ReactMarkdown>
    </div>
  );
}
