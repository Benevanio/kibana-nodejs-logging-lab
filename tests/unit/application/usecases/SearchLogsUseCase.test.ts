import { SearchLogsUseCase } from '../../../../src/application/usecases/SearchLogsUseCase';
import { LogDocument } from '../../../../src/domain/entities/LogDocument';
import { LogRepository } from '../../../../src/domain/repositories/LogRepository';

describe('SearchLogsUseCase', () => {
  it('should search with pagination', async () => {
    const repository: LogRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      delete: jest.fn(),
      search: jest.fn(async () => ({
        items: [
          new LogDocument({
            id: '1',
            application: 'api',
            level: 'INFO',
            message: 'hello',
            service: 'svc',
            createdAt: new Date(),
          }),
        ],
        total: 1,
        page: 2,
        size: 5,
      })),
    } as unknown as LogRepository;

    const logger = { info: jest.fn(), error: jest.fn() };
    const useCase = new SearchLogsUseCase(repository, logger);

    const result = await useCase.execute({ text: 'hello', page: 2, size: 5 });

    expect(result.total).toBe(1);
    expect(repository.search).toHaveBeenCalledWith(
      expect.objectContaining({ page: 2, size: 5, text: 'hello' }),
    );
  });

  it('should reject invalid page and size', async () => {
    const repository = {
      create: jest.fn(),
      findById: jest.fn(),
      search: jest.fn(),
      delete: jest.fn(),
    } as unknown as LogRepository;

    const logger = { info: jest.fn(), error: jest.fn() };
    const useCase = new SearchLogsUseCase(repository, logger);

    await expect(useCase.execute({ page: 0, size: 200 })).rejects.toThrow('page must be >= 1');
  });
});
