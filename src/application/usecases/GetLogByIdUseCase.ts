import { AppLogger } from '../services/AppLogger';
import { NotFoundError } from '../../domain/errors/NotFoundError';
import { ValidationError } from '../../domain/errors/ValidationError';
import { LogDocument } from '../../domain/entities/LogDocument';
import { LogRepository } from '../../domain/repositories/LogRepository';

export class GetLogByIdUseCase {
  constructor(
    private readonly repository: LogRepository,
    private readonly logger: AppLogger,
  ) {}

  async execute(id: string): Promise<LogDocument> {
    if (!id) {
      throw new ValidationError('id is required');
    }

    const document = await this.repository.findById(id);
    if (!document) {
      throw new NotFoundError(`log with id ${id} not found`);
    }

    this.logger.info('log_fetched', { logId: id });
    return document;
  }
}
