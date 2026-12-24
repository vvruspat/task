import type { MonitorRuleCommand } from "./telegram-monitor.contracts.js";

// Only inspect a direct request, never history, forwarded file content or model output.
export function parseMonitorCommand(text: string): MonitorRuleCommand | null {
  const input = text
    .trim()
    .replace(/^[,:—-]\s*/u, "")
    .replace(/^(?:а\s+)?(?:теперь|отныне)[,\s]+/iu, "");
  if (
    /^(?:(?:покажи|перечисли)\s+)?(?:мои\s+|все\s+)?правила(?:\s+(?:чата|мониторинга))?[.?!]?$/iu.test(
      input,
    )
  )
    return { kind: "list" };
  if (/^(?:отмени|удали|забудь)\s+все\s+правила[.!]?$/iu.test(input)) return { kind: "clear" };
  const toggle =
    /^(включи|отключи|выключи)\s+действия\s+для\s+правила\s*[№#]?\s*([1-9]\d{0,8})[.!]?$/iu.exec(
      input,
    );
  if (toggle?.[1] && toggle[2])
    return {
      kind: "automation",
      id: Number(toggle[2]),
      enabled: toggle[1].toLowerCase() === "включи",
    };
  const auto = /^(?:автоправило|выполняй автоматически)\s*[:—-]\s*/iu.exec(input);
  const remove = /^(?:удали|отмени|забудь|отключи)\s+правило\s*[№#]?\s*([1-9]\d{0,8})[.!]?$/iu.exec(
    input,
  );
  if (remove?.[1]) return { kind: "remove", id: Number(remove[1]) };
  const edit = /^(?:измени|обнови|замени)\s+правило\s*[№#]?\s*([1-9]\d{0,8})\s*[:—-]\s*/iu.exec(
    input,
  );
  const prefix =
    auto ??
    edit ??
    /^(?:(?:(?:запомни|добавь|создай|установи)\s+(?:новое\s+)?правило|правило|делай\s+(?:вот\s+)?так|следи\s+за\s+чатом)(?:\s*[:,.—-]\s*|\s+)|запомни\s*[:,]\s*(?=если|когда))/iu.exec(
      input,
    );
  const instruction = input.slice(prefix?.[0].length ?? 0).trim();
  // A conditional question is an ordinary request. An explicit prefix also permits arbitrary wording.
  if (
    !prefix &&
    (!/^(?:если|когда)\s+[^,!?]+(?:,| — | - | то )\s*\S/iu.test(instruction) ||
      /^(?:если|когда)\s+(?:можешь|можно|не сложно|есть время|будет время|успеешь|есть возможность)(?:\s|,)/iu.test(
        instruction,
      ) ||
      /\?\s*$/u.test(instruction))
  )
    return null;
  const match =
    /^(?:если|когда)\s+(?:увидишь|встретишь|(?:кто-то\s+)?напишет|(?:в\s+)?сообщение\s+содержит)\s+(?:(?:слово|фразу)\s+)?[«“"]([^»”"\n]{1,128})[»”"]\s*(?:,|—|-|\sто\s)/iu.exec(
      instruction,
    );
  return {
    kind: "save",
    ...(auto ? { automation: true } : {}),
    id: edit?.[1] ? Number(edit[1]) : null,
    instruction,
    literal: match?.[1]?.trim() || null,
  };
}
