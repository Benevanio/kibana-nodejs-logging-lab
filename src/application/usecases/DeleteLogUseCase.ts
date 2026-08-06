import { AppLogger } from '../services/AppLogger';
import { NotFoundError } from '../../domain/errors/NotFoundError';
import { ValidationError } from '../../domain/errors/ValidationError';
import { LogRepository } from '../../domain/repositories/LogRepository';

export class DeleteLogUseCase {
  constructor(
    private readonly repository: LogRepository,
    private readonly logger: AppLogger,
  ) {}

  async execute(id: string): Promise<void> {
    if (!id) {
      throw new ValidationError('id is required');
    }

    const deleted = await this.repository.delete(id);
    if (!deleted) {
      throw new NotFoundError(`log with id ${id} not found`);
    }

    this.logger.info('log_deleted', { logId: id });
  }
}
