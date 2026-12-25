import { createHmac } from "node:crypto";
import { z } from "zod";
import { monitorConfig } from "./telegram-monitor.config.js";

const answer = z.strictObject({
  model: z.string().min(1).max(200),
  reply: z.string().trim().min(1).max(4000).nullable(),
});

function workerUrl(): URL {
  const url = new URL(process.env["HERMES_TELEGRAM_URL"] ?? "");
  const internal =
    url.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]", "task-hermes"].includes(url.hostname);
  if (
    (!internal && url.protocol !== "https:") ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  )
    throw new Error("Invalid Hermes endpoint");
  return new URL("/turn", url);
}

export async function requestHermesTurn(
  body: string,
  timeoutMs: number,
  onThinking?: () => void,
): Promise<z.infer<typeof answer>> {
  const config = monitorConfig();
  if (!config) throw new Error("Missing Hermes configuration");
  const response = await fetch(workerUrl(), {
    method: "POST",
    body,
    redirect: "error",
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      "Content-Type": "application/json",
      "x-task-signature": createHmac("sha256", config.secret).update(body).digest("hex"),
    },
  });
  if (!response.ok) throw new Error("Hermes unavailable");
  if (response.headers.get("x-hermes-activity") === "thinking") onThinking?.();
  return answer.parse(await response.json());
}
