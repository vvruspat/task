import { createHash, timingSafeEqual } from "node:crypto";
import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  Header,
  Headers,
  HttpCode,
  Injectable,
  Logger,
  Post,
  UnauthorizedException,
} from "@nestjs/common";
import {
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { z } from "zod";
import { loadApiConfig } from "../config.js";
import type {
  SetTelegramAssistantName,
  TelegramAssistantActor,
  TelegramAssistantProfile,
} from "./telegram.contracts.js";
import { setTelegramAssistantName, telegramAssistantProfile } from "./telegram-assistant-name.js";
import { monitorConfig, monitorRepliesEnabled } from "./telegram-monitor.config.js";
import type {
  MonitorBatch,
  MonitorContext,
  MonitorDecision,
  MonitorDestination,
  MonitorMessage,
  MonitorPoll,
  MonitorResult,
  MonitorRuleRequest,
  MonitorRuleResult,
} from "./telegram-monitor.contracts.js";
// biome-ignore lint/style/useImportType: Nest requires the provider value for injection.
import { TypeOrmTelegramContextStore } from "./typeorm-telegram-context.store.js";

class MonitorMessageDto implements MonitorMessage {
  @ApiProperty() readonly text: string = "";
  @ApiProperty({ type: String, nullable: true }) readonly attachment: string | null = null;
}
class MonitorContextDto implements MonitorContext {
  @ApiProperty() readonly instruction: string = "";
  @ApiProperty({ type: [MonitorMessageDto] }) readonly messages: MonitorMessageDto[] = [];
  @ApiProperty({ type: [String] }) readonly projects: string[] = [];
}
export class MonitorPollDto implements MonitorPoll {
  @ApiPropertyOptional() readonly scheduled?: boolean;
  @ApiPropertyOptional() readonly automation?: boolean;
  @ApiProperty() readonly wakeAgent: boolean;
  @ApiProperty({ type: String, nullable: true }) readonly batchId: string | null;
  @ApiProperty({ type: MonitorContextDto, nullable: true })
  readonly context: MonitorContextDto | null;
  constructor(batch: MonitorBatch | null) {
    if (batch?.scheduled) this.scheduled = true;
    if (batch?.automation) this.automation = true;
    this.wakeAgent = batch !== null;
    this.batchId = batch?.batchId ?? null;
    this.context = batch?.context ?? null;
  }
}
export class MonitorDecisionDto implements MonitorDecision {
  @ApiProperty({ format: "uuid" }) readonly batchId: string = "";
  @ApiProperty({ type: String, nullable: true, maxLength: 1500 }) readonly reply: string | null =
    null;
  @ApiProperty({ type: Number, nullable: true, minimum: 0, maximum: 19 }) readonly messageIndex:
    | number
    | null = null;
}
export class MonitorResultDto implements MonitorResult {
  @ApiProperty({ enum: ["ignored", "sent", "preview", "stale"] })
  readonly status: MonitorResult["status"];
  constructor(status: MonitorResult["status"]) {
    this.status = status;
  }
}
const decisionSchema = z
  .strictObject({
    batchId: z.uuid(),
    reply: z.string().trim().min(1).max(1500).nullable(),
    messageIndex: z.number().int().min(0).max(19).nullable(),
  })
  .refine((value) => (value.reply === null) === (value.messageIndex === null));
const header = "x-task-monitor-secret";
function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}
export function monitorWorkspace(secret: unknown): string {
  const config = monitorConfig();
  if (
    !config ||
    typeof secret !== "string" ||
    !timingSafeEqual(digest(secret), digest(config.secret))
  )
    throw new UnauthorizedException("Monitor access denied.");
  return config.workspaceId;
}

@Injectable()
export class TelegramMonitorDelivery {
  async typing(chatId: string, threadId: string | null): Promise<void> {
    const token = loadApiConfig().telegramMiniApp?.botToken;
    if (!token) return;
    try {
      const result = await fetch(`https://api.telegram.org/bot${token}/sendChatAction`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "error",
        signal: AbortSignal.timeout(3000),
        body: JSON.stringify({
          chat_id: chatId,
          action: "typing",
          ...(threadId === null ? {} : { message_thread_id: Number(threadId) }),
        }),
      });
      if (!result.ok) Logger.warn("Telegram rejected typing status.", TelegramMonitorDelivery.name);
    } catch {
      Logger.warn("Telegram typing unavailable.", TelegramMonitorDelivery.name);
    }
  }

  async send(target: MonitorDestination, text: string): Promise<void> {
    const token = loadApiConfig().telegramMiniApp?.botToken;
    if (!token) throw new BadGatewayException("No Telegram transport configured.");
    try {
      const result = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "error",
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          chat_id: target.chatId,
          text,
          ...(target.messageId === null
            ? {}
            : {
                reply_parameters: {
                  message_id: Number(target.messageId),
                  allow_sending_without_reply: false,
                },
              }),
          ...(target.threadId === null ? {} : { message_thread_id: Number(target.threadId) }),
          link_preview_options: { is_disabled: true },
        }),
      });
      if (result.ok && z.object({ ok: z.literal(true) }).safeParse(await result.json()).success)
        return;
    } catch {
      // Network exceptions can contain the bot token in the URL.
      throw new BadGatewayException("Telegram delivery failed.");
    }
    throw new BadGatewayException("Telegram rejected the reply.");
  }
}

@Injectable()
export class TelegramMonitorService {
  constructor(
    private readonly store: TypeOrmTelegramContextStore,
    private readonly delivery: TelegramMonitorDelivery,
  ) {}
  async assistantProfile(actor: TelegramAssistantActor): Promise<TelegramAssistantProfile | null> {
    return this.store.monitorTransaction((manager) => telegramAssistantProfile(manager, actor));
  }

  async setAssistantName(input: SetTelegramAssistantName): Promise<MonitorRuleResult> {
    return this.store.monitorTransaction((manager) => setTelegramAssistantName(manager, input));
  }

  async manage(request: MonitorRuleRequest): Promise<string> {
    return (await this.manageResult(request)).message;
  }
  async manageResult(request: MonitorRuleRequest): Promise<MonitorRuleResult> {
    return this.store.manageMonitorRules(request);
  }
  async poll(secret: unknown): Promise<MonitorPollDto> {
    return new MonitorPollDto(await this.store.takeMonitorContext(monitorWorkspace(secret)));
  }
  async complete(secret: unknown, input: unknown): Promise<MonitorResultDto> {
    const workspaceId = monitorWorkspace(secret);
    const parsed = decisionSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException("Invalid monitor result.");
    const target = await this.store.finishMonitorBatch(workspaceId, parsed.data);
    if (!target) return new MonitorResultDto("stale");
    if (parsed.data.reply === null) return new MonitorResultDto("ignored");
    if (!monitorRepliesEnabled()) return new MonitorResultDto("preview");
    await this.delivery.send(target, parsed.data.reply);
    return new MonitorResultDto("sent");
  }
}

@ApiTags("telegram")
@ApiHeader({
  name: header,
  required: true,
  description: "Dedicated monitor credential scoped to one workspace",
})
@ApiUnauthorizedResponse({ description: "Invalid or disabled monitor credentials." })
@Controller("internal/telegram/monitor")
export class TelegramMonitorController {
  constructor(private readonly monitor: TelegramMonitorService) {}
  @Post("poll")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  @ApiOperation({ summary: "Lease one batch of messages for a user-defined rule in Hermes" })
  @ApiOkResponse({ type: MonitorPollDto })
  async poll(@Headers(header) secret: unknown): Promise<MonitorPollDto> {
    return this.monitor.poll(secret);
  }
  @Post("complete")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  @ApiOperation({
    summary: "Finish a leased batch and optionally reply to the selected source message",
  })
  @ApiOkResponse({ type: MonitorResultDto })
  async complete(
    @Headers(header) secret: unknown,
    @Body() input: MonitorDecisionDto,
  ): Promise<MonitorResultDto> {
    return this.monitor.complete(secret, input);
  }
}
