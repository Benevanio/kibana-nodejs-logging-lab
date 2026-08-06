import { DeleteLogUseCase } from '../../../../src/application/usecases/DeleteLogUseCase';
import { LogRepository } from '../../../../src/domain/repositories/LogRepository';

describe('DeleteLogUseCase', () => {
  it('should delete a log', async () => {
    const repository: LogRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      search: jest.fn(),
      delete: jest.fn(async () => true),
    } as unknown as LogRepository;

    const logger = { info: jest.fn(), error: jest.fn() };
    const useCase = new DeleteLogUseCase(repository, logger);

    await useCase.execute('1');

    expect(repository.delete).toHaveBeenCalledWith('1');
    expect(logger.info).toHaveBeenCalledWith('log_deleted', { logId: '1' });
  });

  it('should throw when log does not exist', async () => {
    const repository: LogRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      search: jest.fn(),
      delete: jest.fn(async () => false),
    } as unknown as LogRepository;

    const logger = { info: jest.fn(), error: jest.fn() };
    const useCase = new DeleteLogUseCase(repository, logger);

    await expect(useCase.execute('missing')).rejects.toThrow('not found');
  });
});
