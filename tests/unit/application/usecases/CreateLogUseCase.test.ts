import { CreateLogUseCase } from '../../../../src/application/usecases/CreateLogUseCase';
import { LogDocument } from '../../../../src/domain/entities/LogDocument';
import { LogRepository, SearchLogResult } from '../../../../src/domain/repositories/LogRepository';
function buildRepositoryMock(): LogRepository {
  return {
    create: jest.fn(async (document: LogDocument) => document),
    findById: jest.fn(),
    search: jest.fn(async (): Promise<SearchLogResult> => ({
      items: [],
      total: 0,
      page: 1,
      size: 10,
    })),
    delete: jest.fn(),
  };
}

describe('CreateLogUseCase', () => {
  it('should create a log document', async () => {
    const repository = buildRepositoryMock();
    const logger = { info: jest.fn(), error: jest.fn() };

    const useCase = new CreateLogUseCase(repository, logger);

    const result = await useCase.execute({
      application: 'checkout',
      level: 'INFO',
      message: 'order created',
      service: 'order-service',
      metadata: { orderId: '123' },
    });

    expect(result.id).toBeDefined();
    expect(result.application).toBe('checkout');
    expect(repository.create).toHaveBeenCalledTimes(1);
    expect(logger.info).toHaveBeenCalledWith('log_created', expect.any(Object));
  });

  it('should throw when required fields are missing', async () => {
    const repository = buildRepositoryMock();
    const logger = { info: jest.fn(), error: jest.fn() };

    const useCase = new CreateLogUseCase(repository, logger);

    await expect(
      useCase.execute({
        application: '',
        level: 'INFO',
        message: 'hello',
        service: 'svc',
      }),
    ).rejects.toThrow('application, level, message and service are required');
  });
});
