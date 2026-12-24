import { createHash, timingSafeEqual } from "node:crypto";
import {
  Controller,
  Header,
  Headers,
  HttpCode,
  Injectable,
  Post,
  UnauthorizedException,
} from "@nestjs/common";
import {
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { monitorConfig } from "./telegram-monitor.config.js";
import type { MonitorContext, MonitorPoll, MonitorProject } from "./telegram-monitor.contracts.js";
// biome-ignore lint/style/useImportType: Nest requires the provider value for injection.
import { TypeOrmTelegramContextStore } from "./typeorm-telegram-context.store.js";

class MonitorProjectDto implements MonitorProject {
  @ApiProperty() readonly title: string = "";
  @ApiProperty({ type: [String] }) readonly tasks: string[] = [];
}
class MonitorContextDto implements MonitorContext {
  @ApiProperty() readonly fileName: string = "";
  @ApiProperty() readonly caption: string = "";
  @ApiProperty({ type: [String] }) readonly replies: string[] = [];
  @ApiProperty({ type: [MonitorProjectDto] }) readonly projects: MonitorProjectDto[] = [];
}
export class MonitorPollDto implements MonitorPoll {
  @ApiProperty() readonly wakeAgent: boolean;
  @ApiProperty({ type: MonitorContextDto, nullable: true })
  readonly context: MonitorContextDto | null;
  constructor(context: MonitorContext | null) {
    this.context = context;
    this.wakeAgent = context !== null;
  }
}

const header = "x-task-monitor-secret";
function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

@Injectable()
export class TelegramMonitorService {
  constructor(private readonly store: TypeOrmTelegramContextStore) {}
  async poll(secret: unknown): Promise<MonitorPollDto> {
    const config = monitorConfig();
    if (
      !config ||
      typeof secret !== "string" ||
      !timingSafeEqual(digest(secret), digest(config.secret))
    ) {
      throw new UnauthorizedException("Monitor access denied.");
    }
    return new MonitorPollDto(await this.store.takeMonitorContext(config.workspaceId));
  }
}

@ApiTags("telegram")
@Controller("internal/telegram/monitor")
export class TelegramMonitorController {
  constructor(private readonly monitor: TelegramMonitorService) {}
  @Post("poll")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  @ApiHeader({
    name: header,
    required: true,
    description: "Dedicated monitor credential scoped to one workspace",
  })
  @ApiOperation({ summary: "Consume one ready audio observation for a Hermes cron pre-check" })
  @ApiOkResponse({ type: MonitorPollDto })
  @ApiUnauthorizedResponse({ description: "Invalid or disabled monitor credentials." })
  async poll(@Headers(header) secret: unknown): Promise<MonitorPollDto> {
    return this.monitor.poll(secret);
  }
}
