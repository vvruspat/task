import type { EntityManager } from "typeorm";
import { z } from "zod";
import type {
  SetTelegramAssistantName,
  TelegramAssistantActor,
  TelegramAssistantProfile,
} from "./telegram.contracts.js";
import { hermesTelegramEnabled } from "./telegram-monitor.config.js";
import type { MonitorRuleResult } from "./telegram-monitor.contracts.js";
import { telegramConnectionJoin } from "./telegram-monitor.store.js";

export const assistantNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(48)
  .describe("The assistant's chosen display name in its natural base form.");

const actorJoin = `FROM telegram_chats c ${telegramConnectionJoin}
 JOIN workspace_members u ON u.workspace_id=c.workspace_id
 JOIN telegram_identities t ON t.user_id=u.user_id`;
const actorScope = `c.workspace_id=$1 AND c.telegram_chat_id=$2 AND t.telegram_id=$3`;

export async function telegramAssistantProfile(
  manager: EntityManager,
  actor: TelegramAssistantActor,
): Promise<TelegramAssistantProfile | null> {
  if (!hermesTelegramEnabled(actor.workspaceId)) return null;
  const [profile] = await manager.query<TelegramAssistantProfile[]>(
    // The address is public in a connected chat. Recognition grants no access.
    `SELECT n.name, u.role='owner' IS TRUE AS owner, u.user_id IS NOT NULL AS member
     FROM telegram_chats c ${telegramConnectionJoin}
     LEFT JOIN telegram_assistant_names n ON n.workspace_id=c.workspace_id
     LEFT JOIN telegram_identities t ON t.telegram_id=$3
     LEFT JOIN workspace_members u ON u.workspace_id=c.workspace_id AND u.user_id=t.user_id
     WHERE c.workspace_id=$1 AND c.telegram_chat_id=$2 LIMIT 1`,
    [actor.workspaceId, actor.telegramChatId, actor.telegramId],
  );
  return profile ?? null;
}

export async function setTelegramAssistantName(
  manager: EntityManager,
  input: SetTelegramAssistantName,
): Promise<MonitorRuleResult> {
  const parsed = assistantNameSchema.safeParse(input.name);
  if (!parsed.success) return { ok: false, message: "Имя должно содержать от 1 до 48 символов." };
  if (!hermesTelegramEnabled(input.workspaceId)) return { ok: false, message: "Hermes выключен." };
  const [saved] = await manager.query<{ name: string }[]>(
    `INSERT INTO telegram_assistant_names(workspace_id,name)
     SELECT c.workspace_id,$5 ${actorJoin}
     WHERE ${actorScope} AND u.user_id=$4 AND u.role='owner'
     LIMIT 1 FOR SHARE OF c,i,w,u,t
     ON CONFLICT (workspace_id) DO UPDATE SET name=EXCLUDED.name RETURNING name`,
    [
      input.workspaceId,
      input.telegramChatId,
      input.telegramId,
      input.userId,
      parsed.data.normalize("NFC"),
    ],
  );
  if (!saved)
    return {
      ok: false,
      message: "Только владелец может менять имя помощника в подключённом чате.",
    };
  return {
    ok: true,
    message: `Теперь я ${saved.name}. Во всех подключённых чатах этого пространства можно обращаться ко мне без @.`,
  };
}
