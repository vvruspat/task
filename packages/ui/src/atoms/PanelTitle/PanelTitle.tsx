import type { ReactNode } from "react";
export function PanelTitle({ title }: Readonly<{ title: string }>): ReactNode {
  return <h2 className="panel-title">{title}</h2>;
}
