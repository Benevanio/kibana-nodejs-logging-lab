import { randomUUID } from 'crypto';
import { Client } from '@elastic/elasticsearch';
import { LogDocument } from '../../../src/domain/entities/LogDocument';
import { ensureLogIndex } from '../../../src/infrastructure/elasticsearch/ensureLogIndex';
import { ElasticsearchLogRepository } from '../../../src/infrastructure/elasticsearch/repositories/ElasticsearchLogRepository';

const runIntegration = process.env.RUN_INTEGRATION === 'true' ? describe : describe.skip;

runIntegration('ElasticsearchLogRepository integration', () => {
  let client: Client;
  let repository: ElasticsearchLogRepository;
  let indexName: string;

  beforeAll(async () => {
    const node = process.env.ELASTICSEARCH_NODE ?? 'http://localhost:9200';
    client = new Client({ node });

    await client.ping();

    indexName = `application_logs_test_${Date.now()}_${randomUUID().slice(0, 8)}`;
    await ensureLogIndex(client, indexName);

    repository = new ElasticsearchLogRepository(client, indexName);
  });

  afterAll(async () => {
    if (indexName) {
      await client.indices.delete({ index: indexName }, { ignore: [404] });
    }
    await client.close();
  });

  it('should create, find, search and delete documents', async () => {
    const document = new LogDocument({
      id: randomUUID(),
      application: 'checkout',
      level: 'INFO',
      message: 'payment approved',
      service: 'payments',
      userId: 'user-1',
      createdAt: new Date(),
      metadata: { orderId: 'ord-1' },
    });

    await repository.create(document);

    const found = await repository.findById(document.id);
    expect(found).not.toBeNull();
    expect(found?.message).toBe('payment approved');

    const searchResult = await repository.search({
      application: 'checkout',
      text: 'payment',
      page: 1,
      size: 10,
    });

    expect(searchResult.total).toBeGreaterThanOrEqual(1);

    const deleted = await repository.delete(document.id);
    expect(deleted).toBe(true);

    const afterDelete = await repository.findById(document.id);
    expect(afterDelete).toBeNull();
  });
});
