import { Client, errors } from '@elastic/elasticsearch';
import { LogDocument, LogDocumentProps } from '../../../domain/entities/LogDocument';
import {
  LogRepository,
  SearchLogFilters,
  SearchLogResult,
} from '../../../domain/repositories/LogRepository';

interface ElasticsearchLogSource {
  application: string;
  level: string;
  message: string;
  service: string;
  userId?: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export class ElasticsearchLogRepository implements LogRepository {
  constructor(
    private readonly client: Client,
    private readonly index: string,
  ) {}

  async create(document: LogDocument): Promise<LogDocument> {
    const source = this.toElasticsearchSource(document.toPrimitives());

    await this.client.index({
      index: this.index,
      id: document.id,
      body: source,
      refresh: 'wait_for',
    });

    return document;
  }

  async findById(id: string): Promise<LogDocument | null> {
    try {
      const response = (await this.client.get({
        index: this.index,
        id,
      })) as any;

      if (!response.body?._source) {
        return null;
      }

      return this.toDomain(id, response.body._source);
    } catch (error) {
      if (error instanceof errors.ResponseError && error.statusCode === 404) {
        return null;
      }
      throw error;
    }
  }

  async search(filters: SearchLogFilters): Promise<SearchLogResult> {
    const body = {
      query: {
        bool: {
          filter: this.buildFilters(filters),
          must: filters.text
            ? [
                {
                  match: {
                    message: filters.text,
                  },
                },
              ]
            : [],
        },
      },
      sort: [{ createdAt: { order: 'desc' as const } }],
      from: (filters.page - 1) * filters.size,
      size: filters.size,
    };

    const response = (await this.client.search({
      index: this.index,
      body,
    })) as any;

    const hits = response.body?.hits?.hits ?? [];
    const totalRaw = response.body?.hits?.total;
    const total = typeof totalRaw === 'number' ? totalRaw : (totalRaw?.value ?? 0);

    return {
      items: hits.map((hit: any) => this.toDomain(hit._id, hit._source)),
      total,
      page: filters.page,
      size: filters.size,
    };
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.client.delete({
        index: this.index,
        id,
        refresh: 'wait_for',
      });
      return true;
    } catch (error) {
      if (error instanceof errors.ResponseError && error.statusCode === 404) {
        return false;
      }
      throw error;
    }
  }

  private buildFilters(filters: SearchLogFilters): Array<Record<string, unknown>> {
    const result: Array<Record<string, unknown>> = [];

    if (filters.application) {
      result.push({ term: { application: filters.application } });
    }
    if (filters.level) {
      result.push({ term: { level: filters.level } });
    }
    if (filters.service) {
      result.push({ term: { service: filters.service } });
    }
    if (filters.from || filters.to) {
      result.push({
        range: {
          createdAt: {
            gte: filters.from?.toISOString(),
            lte: filters.to?.toISOString(),
          },
        },
      });
    }

    return result;
  }

  private toDomain(id: string, source: ElasticsearchLogSource): LogDocument {
    return new LogDocument({
      id,
      application: source.application,
      level: source.level,
      message: source.message,
      service: source.service,
      userId: source.userId,
      createdAt: new Date(source.createdAt),
      metadata: source.metadata,
    });
  }

  private toElasticsearchSource(props: LogDocumentProps): ElasticsearchLogSource {
    return {
      application: props.application,
      level: props.level,
      message: props.message,
      service: props.service,
      userId: props.userId,
      createdAt: props.createdAt.toISOString(),
      metadata: props.metadata,
    };
  }
}
