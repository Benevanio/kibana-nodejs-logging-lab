import pino, { Logger } from 'pino';
import { AppLogger } from '../../application/services/AppLogger';
import { LogSink } from './LogSink';

export class PinoLoggerAdapter implements AppLogger {
  private readonly logger: Logger;

  constructor(
    private readonly sinks: LogSink[] = [],
    logger?: Logger,
  ) {
    this.logger =
      logger ??
      pino({
        level: process.env.LOG_LEVEL ?? 'info',
      });
  }

  info(message: string, metadata: Record<string, unknown> = {}): void {
    this.logger.info(metadata, message);
    void this.publish('info', message, metadata);
  }

  error(message: string, error?: Error, metadata: Record<string, unknown> = {}): void {
    this.logger.error({ ...metadata, err: error }, message);
    void this.publish('error', message, {
      ...metadata,
      stack: error?.stack,
      error: error?.message,
    });
  }

  private async publish(
    level: string,
    message: string,
    metadata: Record<string, unknown>,
  ): Promise<void> {
    const entry = {
      application: String(metadata.application ?? 'api'),
      level,
      message,
      service: String(metadata.service ?? 'http'),
      userId: typeof metadata.userId === 'string' ? metadata.userId : undefined,
      createdAt: new Date().toISOString(),
      metadata,
    };

    await Promise.all(
      this.sinks.map(async (sink) => {
        try {
          await sink.write(entry);
        } catch (error) {
          this.logger.warn({ err: error }, 'failed_to_write_sink');
        }
      }),
    );
  }
}
