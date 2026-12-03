"use client";
import { Avatar, Badge, Flex, IconButton, Select, Table, Text } from "@radix-ui/themes";
import type { WorkspaceMember } from "@task/api-client";
import { Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../../i18n/i18n.js";
import { ConfirmationDialog } from "../../organisms/ConfirmationDialog/ConfirmationDialog.js";

type AssignableRole = Exclude<WorkspaceMember["role"], "owner">;
export function MemberTable({
  members,
  canManage,
  updateRole,
  removeMember,
  busyMemberId,
  error,
}: Readonly<{
  members: readonly WorkspaceMember[];
  canManage: (member: WorkspaceMember) => boolean;
  updateRole: (member: WorkspaceMember, role: AssignableRole) => void;
  removeMember: (member: WorkspaceMember) => void;
  busyMemberId: string | null;
  error: string | null;
}>): ReactNode {
  const { t } = useI18n();

  return (
    <Flex direction="column" gap="3">
      <Table.Root variant="surface">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell>{t("common.name")}</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>{t("common.email")}</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>{t("invitations.role")}</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell />
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {members.map((member) => {
            const manageable = canManage(member);
            return (
              <Table.Row key={member.id}>
                <Table.RowHeaderCell>
                  <Flex align="center" gap="2">
                    <Avatar
                      fallback={member.displayName.slice(0, 1)}
                      src={member.avatarUrl ?? undefined}
                      size="1"
                      color="indigo"
                    />
                    <Text size="2" weight="medium">
                      {member.displayName}
                    </Text>
                  </Flex>
                </Table.RowHeaderCell>
                <Table.Cell>
                  <Text size="2" color="gray">
                    {member.email ?? "—"}
                  </Text>
                </Table.Cell>
                <Table.Cell>
                  {manageable && member.role !== "owner" ? (
                    <Select.Root
                      value={member.role}
                      disabled={busyMemberId !== null}
                      onValueChange={(value) => {
                        if (isAssignableRole(value)) void updateRole(member, value);
                      }}
                    >
                      <Select.Trigger
                        aria-label={t("workspace.memberRoleLabel", { name: member.displayName })}
                        variant="surface"
                      />
                      <Select.Content>
                        <Select.Item value="admin">{t("workspace.role.admin")}</Select.Item>
                        <Select.Item value="member">{t("workspace.role.member")}</Select.Item>
                        <Select.Item value="guest">{t("workspace.role.guest")}</Select.Item>
                      </Select.Content>
                    </Select.Root>
                  ) : (
                    <Badge color={member.role === "owner" ? "indigo" : "gray"} variant="soft">
                      {t(`workspace.role.${member.role}`)}
                    </Badge>
                  )}
                </Table.Cell>
                <Table.Cell>
                  {manageable && (
                    <ConfirmationDialog
                      trigger={
                        <IconButton
                          aria-label={t("workspace.removeMember", { name: member.displayName })}
                          color="red"
                          disabled={busyMemberId !== null}
                          size="1"
                          variant="ghost"
                        >
                          <Trash2 size={14} />
                        </IconButton>
                      }
                      title={t("workspace.removeMemberTitle")}
                      description={t("workspace.removeMemberConfirm", { name: member.displayName })}
                      cancelLabel={t("common.cancel")}
                      actionLabel={t("common.delete")}
                      onConfirm={() => void removeMember(member)}
                      closeOnConfirm
                    />
                  )}
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
      {error !== null && (
        <Text color="red" size="2">
          {error}
        </Text>
      )}
    </Flex>
  );
}
function isAssignableRole(value: string): value is AssignableRole {
  return value === "admin" || value === "member" || value === "guest";
}
