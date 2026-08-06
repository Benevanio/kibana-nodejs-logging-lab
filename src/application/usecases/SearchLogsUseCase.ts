
import { ValidationError } from '../../domain/errors/ValidationError';
import { LogRepository, SearchLogResult } from '../../domain/repositories/LogRepository';
import { SearchLogsDTO } from '../DTO/SearchLogsDTO';
import { AppLogger } from '../services/AppLogger';

export class SearchLogsUseCase {
  constructor(
    private readonly repository: LogRepository,
    private readonly logger: AppLogger,
  ) {}

  async execute(input: SearchLogsDTO): Promise<SearchLogResult> {
    const page = input.page ?? 1;
    const size = input.size ?? 10;

    if (page < 1 || size < 1 || size > 100) {
      throw new ValidationError('page must be >= 1 and size must be between 1 and 100');
    }

    const from = input.from ? new Date(input.from) : undefined;
    const to = input.to ? new Date(input.to) : undefined;

    if (from && Number.isNaN(from.getTime())) {
      throw new ValidationError('from must be a valid date');
    }

    if (to && Number.isNaN(to.getTime())) {
      throw new ValidationError('to must be a valid date');
    }

    const result = await this.repository.search({
      application: input.application,
      level: input.level,
      service: input.service,
      text: input.text,
      from,
      to,
      page,
      size,
    });

    this.logger.info('logs_searched', {
      total: result.total,
      page: result.page,
      size: result.size,
    });

    return result;
  }
}
