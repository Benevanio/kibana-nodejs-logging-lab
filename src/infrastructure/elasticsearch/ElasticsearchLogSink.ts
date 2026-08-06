import { Client } from '@elastic/elasticsearch';
import { LogSink, LogSinkEntry } from '../../shared/logger/LogSink';

export class ElasticsearchLogSink implements LogSink {
  constructor(
    private readonly client: Client,
    private readonly index: string,
  ) {}

  async write(entry: LogSinkEntry): Promise<void> {
    await this.client.index({
      index: this.index,
      body: entry,
    });
  }
}
