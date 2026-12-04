import { Text } from "@radix-ui/themes";
import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
export function ResourceLink({
  href,
  label,
}: Readonly<{ href: string; label: string }>): ReactNode {
  return (
    <Text asChild size="2" weight="medium">
      <a href={href} rel="noreferrer" target="_blank">
        {label} <ExternalLink size={12} />
      </a>
    </Text>
  );
}
