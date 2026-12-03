import { Avatar } from "@radix-ui/themes";
import type { WorkspaceMember } from "@task/api-client";
import type { ReactNode } from "react";

const colors = ["indigo", "teal", "iris", "gray", "blue", "violet"] as const;
export function MemberAvatar({
  member,
  size = "1",
}: Readonly<{
  member: Pick<WorkspaceMember, "displayName" | "userId" | "avatarUrl">;
  size?: "1" | "2";
}>): ReactNode {
  const initials = member.displayName
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase();
  const colorIndex =
    Array.from(member.userId).reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 0) %
    colors.length;
  return (
    <Avatar
      radius="full"
      size={size}
      color={colors[colorIndex] ?? "gray"}
      variant="solid"
      src={member.avatarUrl ?? undefined}
      fallback={initials || "?"}
      title={member.displayName}
      aria-label={member.displayName}
    />
  );
}
