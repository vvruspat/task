import { PassThrough } from "node:stream";
import {
  Body,
  Controller,
  Header,
  Headers,
  Logger,
  Post,
  StreamableFile,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiHeader,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from "@nestjs/swagger";
import { ApiBotSharedSecret, BotSharedSecretGuard } from "../auth/bot-shared-secret.guard.js";
import type { CreateTelegramAgentRunInput, TelegramAgentRunEvent } from "./agent.contracts.js";
import {
  AgentRunIntakeResponseDto,
  CreateTelegramAgentRunDto,
  ParseCreateTelegramAgentRunBodyPipe,
  TelegramAgentDoneEventDto,
  TelegramAgentErrorEventDto,
  TelegramAgentStatusEventDto,
} from "./agent.dto.js";
// biome-ignore lint/style/useImportType: Nest constructor injection needs the service value at runtime.
import { AgentService } from "./agent.service.js";

const telegramStreamEvents = [
  TelegramAgentStatusEventDto,
  TelegramAgentDoneEventDto,
  TelegramAgentErrorEventDto,
];

@ApiTags("agent")
@ApiBotSharedSecret()
@UseGuards(BotSharedSecretGuard)
@Controller("internal/agent/telegram")
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Post("runs")
  @Header("Cache-Control", "no-store, no-transform")
  @Header("X-Accel-Buffering", "no")
  @ApiOperation({ summary: "Record a Telegram-originated agent request" })
  @ApiHeader({
    name: "accept",
    required: false,
    description: "Request application/x-ndjson for live progress.",
  })
  @ApiBody({ type: CreateTelegramAgentRunDto })
  @ApiExtraModels(AgentRunIntakeResponseDto, ...telegramStreamEvents)
  @ApiCreatedResponse({
    description:
      "Agent result, or a newline-delimited stream of status events followed by done or error.",
    content: {
      "application/json": { schema: { $ref: getSchemaPath(AgentRunIntakeResponseDto) } },
      "application/x-ndjson": {
        schema: { oneOf: telegramStreamEvents.map((event) => ({ $ref: getSchemaPath(event) })) },
      },
    },
  })
  @ApiBadRequestResponse({ description: "Agent request payload is invalid." })
  @ApiUnauthorizedResponse({ description: "Telegram bot shared secret is missing or invalid." })
  @ApiForbiddenResponse({ description: "User is not a member of the workspace." })
  @ApiNotFoundResponse({ description: "Telegram user or chat is not linked." })
  createTelegramRun(
    @Body(new ParseCreateTelegramAgentRunBodyPipe()) input: CreateTelegramAgentRunInput,
    @Headers("accept") accept?: string,
  ): Promise<AgentRunIntakeResponseDto> | StreamableFile {
    if (!accept?.split(",").some((mediaType) => mediaType.trim() === "application/x-ndjson")) {
      return this.agentService.createTelegramRun(input);
    }

    const stream = new PassThrough();
    const encode = (event: TelegramAgentRunEvent): string => `${JSON.stringify(event)}\n`;
    void this.agentService
      .createTelegramRun(input, (progress) => {
        if (progress.state === "running") {
          stream.write(encode({ type: "status", label: progress.label }));
        }
      })
      .then(
        (result) => stream.end(encode({ type: "done", result })),
        (error: unknown) => {
          Logger.error(
            error instanceof Error ? error.name : "Unknown agent error",
            AgentController.name,
          );
          stream.end(encode({ type: "error" }));
        },
      );
    return new StreamableFile(stream, { type: "application/x-ndjson; charset=utf-8" });
  }
}
