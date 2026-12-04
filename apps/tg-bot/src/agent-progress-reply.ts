import type { TelegramReplyAction } from "./message-handler.js";
import type { TelegramReplySender, TelegramSendMessageResult } from "./telegram-sender.js";

export class AgentProgressReply {
  private message: TelegramSendMessageResult | undefined;
  private update: Promise<void> | undefined;
  private timer: NodeJS.Timeout | undefined;
  private stopped = false;
  private label = "";
  private useAnimatedEmoji = true;
  private hourglass: "⏳" | "⌛" = "⏳";
  private readonly startedAt = Date.now();

  constructor(
    private readonly sender: TelegramReplySender,
    private readonly target: Omit<TelegramReplyAction, "text" | "inlineKeyboard" | "progressEmoji">,
    private readonly logger: { error(error: unknown): void },
  ) {}

  report(label: string): void {
    this.label = label.trim().slice(0, 180);
    this.update ??= this.refresh();
  }

  private async refresh(): Promise<void> {
    const seconds = Math.floor((Date.now() - this.startedAt) / 1000);
    const text = this.message ? `${this.label}… · ${seconds} с` : `${this.label}…`;
    const reply: TelegramReplyAction = {
      ...this.target,
      ...(this.useAnimatedEmoji
        ? { progressEmoji: this.hourglass, text }
        : { text: `${this.hourglass} ${text}` }),
    };
    try {
      this.message = this.message
        ? await this.sender.editReply(this.message.messageId, reply)
        : await this.sender.sendReply(reply);
      if (this.message.usedPlainEmoji) this.useAnimatedEmoji = false;
      this.hourglass = this.hourglass === "⏳" ? "⌛" : "⏳";
    } catch (error) {
      this.logger.error(error);
      return;
    }

    if (!this.stopped) {
      this.timer = setTimeout(() => {
        this.update = this.refresh();
      }, 5000);
    }
  }

  async stop(): Promise<void> {
    this.stopped = true;
    clearTimeout(this.timer);
    await this.update;
  }

  async finish(reply: TelegramReplyAction): Promise<TelegramSendMessageResult> {
    await this.stop();
    if (this.message) {
      try {
        return await this.sender.editReply(this.message.messageId, reply);
      } catch (error) {
        this.logger.error(error);
      }
    }
    return this.sender.sendReply(reply);
  }
}
