import { Body, Controller, Header, Headers, HttpCode, Post, Res } from "@nestjs/common";
import {
  ApiExcludeEndpoint,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
} from "@nestjs/swagger";
import type { FastifyReply } from "fastify";
import type {
  MonitorSession,
  MonitorSessionRequest,
  MonitorTool,
} from "../telegram/telegram-monitor.contracts.js";
// biome-ignore lint/style/useImportType: Nest constructor injection requires the provider value.
import { HermesTelegramRuntime } from "./hermes-telegram.runtime.js";
// biome-ignore lint/style/useImportType: Nest constructor injection requires the provider value.
import { MonitorMcpService } from "./monitor-mcp.service.js";

export class MonitorSessionRequestDto implements MonitorSessionRequest {
  @ApiProperty({ format: "uuid" }) readonly batchId: string = "";
  @ApiProperty({ minimum: 0, maximum: 19 }) readonly messageIndex: number = 0;
  @ApiPropertyOptional() readonly allowReply?: boolean;
  @ApiPropertyOptional({ type: [String], minItems: 1, maxItems: 16 }) readonly tools?: string[];
}
class MonitorToolDto implements MonitorTool {
  @ApiProperty() readonly name: string = "";
  @ApiProperty() readonly description: string = "";
  @ApiProperty() readonly mutation: boolean = false;
}
export class MonitorSessionDto implements MonitorSession {
  @ApiProperty({ type: String, nullable: true }) readonly token: string | null = null;
  @ApiProperty() readonly allowReply: boolean = false;
  @ApiProperty({ type: [MonitorToolDto] }) readonly tools: MonitorToolDto[] = [];
}

@ApiTags("telegram")
@Controller("internal/telegram/monitor")
export class MonitorMcpController {
  constructor(
    private readonly service: MonitorMcpService,
    private readonly hermes: HermesTelegramRuntime,
  ) {}
  @Post("session")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  @ApiHeader({ name: "x-task-monitor-secret", required: true })
  @ApiOperation({
    summary: "Discover or bind a rule's tools and issue a short-lived MCP credential",
  })
  @ApiOkResponse({ type: MonitorSessionDto })
  async session(
    @Headers("x-task-monitor-secret") secret: unknown,
    @Body() input: MonitorSessionRequestDto,
  ): Promise<MonitorSessionDto> {
    return this.service.session(secret, input);
  }

  // Private MCP Streamable HTTP. JSON-RPC is validated and negotiated by the MCP SDK.
  @ApiExcludeEndpoint()
  @Post("mcp")
  async mcp(
    @Headers("authorization") authorization: unknown,
    @Body() body: unknown,
    @Res() reply: FastifyReply,
  ): Promise<void> {
    const response =
      typeof authorization === "string" && authorization.startsWith("Bearer turn-")
        ? await this.hermes.handleMcp(authorization.slice(7), body)
        : await this.service.handle(authorization, body);
    await reply
      .code(response.status)
      .header("Cache-Control", "no-store")
      .type("application/json")
      .send(response.body ? await response.text() : undefined);
  }
}
