import { randomUUID } from 'crypto';
import { LogDocument } from '../../domain/entities/LogDocument';
import { ValidationError } from '../../domain/errors/ValidationError';
import { LogRepository } from '../../domain/repositories/LogRepository';
import { CreateLogDTO } from '../DTO/CreateLogDTO';
import { AppLogger } from '../services/AppLogger';

export class CreateLogUseCase {
  constructor(
    private readonly repository: LogRepository,
    private readonly logger: AppLogger,
  ) {}

  async execute(input: CreateLogDTO): Promise<LogDocument> {
    if (!input.application || !input.level || !input.message || !input.service) {
      throw new ValidationError('application, level, message and service are required');
    }

    const createdAt = input.createdAt ? new Date(input.createdAt) : new Date();
    if (Number.isNaN(createdAt.getTime())) {
      throw new ValidationError('createdAt must be a valid date');
    }

    const document = new LogDocument({
      id: randomUUID(),
      application: input.application,
      level: input.level,
      message: input.message,
      service: input.service,
      userId: input.userId,
      createdAt,
      metadata: input.metadata,
    });

    const created = await this.repository.create(document);
    this.logger.info('log_created', { logId: created.id, level: created.level });

    return created;
  }
}
