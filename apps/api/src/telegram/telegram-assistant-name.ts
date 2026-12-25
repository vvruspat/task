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
  .regex(/^\p{L}[\p{L}\p{M}\p{N}]*(?:[ ’'-][\p{L}\p{M}\p{N}]+)*$/u)
  .describe(
    "The exact new name given to the assistant by the owner in this message. Letters, digits, spaces, apostrophes and hyphens only.",
  );

function fold(text: string): string {
  return text.normalize("NFC").trim().replace(/\s+/gu, " ").toLowerCase();
}

export function addressesAssistant(text: string, name: string | null): boolean {
  if (!name) return false;
  const message = fold(text);
  const prefix = fold(name);
  if (!message.startsWith(prefix)) return false;
  const rest = message.slice(prefix.length);
  return rest === "" || /^[\s,.:;!?…—–，、！？]/u.test(rest);
}

// Restrict the model to names the author actually typed. Never treat a name from
// retrieved history, another user's message or a tool response as a rename.
export function mentionsNewName(text: string, name: string): boolean {
  const message = fold(text);
  const value = fold(name);
  if (!value) return false;
  for (let i = message.indexOf(value); i >= 0; i = message.indexOf(value, i + 1)) {
    const before = message.slice(0, i);
    const after = message.slice(i + value.length);
    if (!/[\p{L}\p{M}\p{N}_][’'-]?$/u.test(before) && !/^[’'-]?[\p{L}\p{M}\p{N}_]/u.test(after))
      return true;
  }
  return false;
}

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
    `SELECT n.name,u.role='owner' AS owner ${actorJoin}
     LEFT JOIN telegram_assistant_names n ON n.workspace_id=c.workspace_id
     WHERE ${actorScope} LIMIT 1`,
    [actor.workspaceId, actor.telegramChatId, actor.telegramId],
  );
  return profile ?? null;
}

export async function setTelegramAssistantName(
  manager: EntityManager,
  input: SetTelegramAssistantName,
): Promise<MonitorRuleResult> {
  const parsed = assistantNameSchema.safeParse(input.name);
  if (!parsed.success || !mentionsNewName(input.inputText, parsed.data))
    return { ok: false, message: "Назови новое имя помощника в самом сообщении." };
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
    message: `Теперь я ${saved.name}. Во всех подключённых чатах этого пространства можешь начинать сообщение с моего имени без @.`,
  };
}
