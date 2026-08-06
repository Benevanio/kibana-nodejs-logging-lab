import { LogDocument } from '../../../../src/domain/entities/LogDocument';
import { ElasticsearchLogRepository } from '../../../../src/infrastructure/elasticsearch/repositories/ElasticsearchLogRepository';

describe('ElasticsearchLogRepository', () => {
  it('should call client.index when creating a log', async () => {
    const client = {
      index: jest.fn(async () => ({})),
      get: jest.fn(),
      search: jest.fn(),
      delete: jest.fn(),
    };

    const repository = new ElasticsearchLogRepository(client as any, 'application_logs');

    const doc = new LogDocument({
      id: '1',
      application: 'api',
      level: 'INFO',
      message: 'created',
      service: 'svc',
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
    });

    await repository.create(doc);

    expect(client.index).toHaveBeenCalledWith(
      expect.objectContaining({
        index: 'application_logs',
        id: '1',
        refresh: 'wait_for',
      }),
    );
  });

  it('should map search result correctly', async () => {
    const client = {
      index: jest.fn(),
      get: jest.fn(),
      delete: jest.fn(),
      search: jest.fn(async () => ({
        body: {
          hits: {
            total: { value: 1 },
            hits: [
              {
                _id: 'abc',
                _source: {
                  application: 'api',
                  level: 'ERROR',
                  message: 'boom',
                  service: 'orders',
                  createdAt: '2024-01-01T00:00:00.000Z',
                },
              },
            ],
          },
        },
      })),
    };

    const repository = new ElasticsearchLogRepository(client as any, 'application_logs');

    const result = await repository.search({ page: 1, size: 10, text: 'boom' });

    expect(result.total).toBe(1);
    expect(result.items[0]!.id).toBe('abc');
  });
});
