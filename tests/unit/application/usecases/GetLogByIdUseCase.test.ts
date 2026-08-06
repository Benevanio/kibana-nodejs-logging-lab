import { GetLogByIdUseCase } from '../../../../src/application/usecases/GetLogByIdUseCase';
import { LogDocument } from '../../../../src/domain/entities/LogDocument';
import { LogRepository } from '../../../../src/domain/repositories/LogRepository';

function buildRepositoryMock(document: LogDocument | null): LogRepository {
  return {
    create: jest.fn(),
    findById: jest.fn(async () => document),
    search: jest.fn(),
    delete: jest.fn(),
  } as unknown as LogRepository;
}

describe('GetLogByIdUseCase', () => {
  it('should return a log by id', async () => {
    const document = new LogDocument({
      id: '1',
      application: 'app',
      level: 'INFO',
      message: 'ok',
      service: 'svc',
      createdAt: new Date(),
    });

    const repository = buildRepositoryMock(document);
    const logger = { info: jest.fn(), error: jest.fn() };
    const useCase = new GetLogByIdUseCase(repository, logger);

    const result = await useCase.execute('1');

    expect(result.id).toBe('1');
    expect(logger.info).toHaveBeenCalledWith('log_fetched', { logId: '1' });
  });

  it('should throw when log is not found', async () => {
    const repository = buildRepositoryMock(null);
    const logger = { info: jest.fn(), error: jest.fn() };
    const useCase = new GetLogByIdUseCase(repository, logger);

    await expect(useCase.execute('missing')).rejects.toThrow('not found');
  });
});
