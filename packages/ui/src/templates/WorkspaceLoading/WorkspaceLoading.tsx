import { Skeleton } from "@radix-ui/themes";
import type { ReactNode } from "react";
import { LoadingPanel } from "../../molecules/LoadingPanel/LoadingPanel.js";
import { WorkspaceFrame } from "../WorkspaceFrame/WorkspaceFrame.js";
export function WorkspaceLoading({
  label,
  navigationLabel,
  items,
}: Readonly<{ label: string; navigationLabel: string; items: readonly string[] }>): ReactNode {
  return (
    <WorkspaceFrame
      busy
      sidebar={
        <>
          <div className="brand">
            <Skeleton height="36px" width="180px" />
          </div>
          <nav aria-label={navigationLabel}>
            {items.map((key) => (
              <Skeleton key={key} height="32px" width="100%" />
            ))}
          </nav>
          <Skeleton height="40px" width="100%" />
        </>
      }
      header={
        <>
          <Skeleton height="24px" width="220px" />
          <Skeleton height="28px" width="96px" />
        </>
      }
    >
      <LoadingPanel label={label} />
    </WorkspaceFrame>
  );
}
