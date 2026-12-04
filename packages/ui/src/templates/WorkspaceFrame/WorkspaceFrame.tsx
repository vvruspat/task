import type { ReactNode } from "react";
export function WorkspaceFrame({
  compact = false,
  sidebar,
  header,
  children,
  overlays,
  busy = false,
}: Readonly<{
  compact?: boolean;
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
  overlays?: ReactNode;
  busy?: boolean;
}>): ReactNode {
  return (
    <main
      className={compact ? "workspace sidebar-compact" : "workspace"}
      aria-busy={busy || undefined}
      aria-live={busy ? "polite" : undefined}
      role={busy ? "status" : undefined}
    >
      <aside className="sidebar">{sidebar}</aside>
      <section className="main">
        <header className="topbar">{header}</header>
        <div className="route-content">{children}</div>
      </section>
      {overlays}
    </main>
  );
}
