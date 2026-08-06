import { CreateLogUseCase } from './application/usecases/CreateLogUseCase';
import { DeleteLogUseCase } from './application/usecases/DeleteLogUseCase';
import { GetLogByIdUseCase } from './application/usecases/GetLogByIdUseCase';
import { SearchLogsUseCase } from './application/usecases/SearchLogsUseCase';
import { createElasticsearchClient } from './infrastructure/elasticsearch/client';
import { ElasticsearchLogSink } from './infrastructure/elasticsearch/ElasticsearchLogSink';
import { ensureLogIndex } from './infrastructure/elasticsearch/ensureLogIndex';
import { ElasticsearchLogRepository } from './infrastructure/elasticsearch/repositories/ElasticsearchLogRepository';
import { LogController } from './infrastructure/http/controllers/LogController';
import { createHttpServer } from './infrastructure/http/server';
import { loadEnv } from './shared/env/env';
import { PinoLoggerAdapter } from './shared/logger/PinoLoggerAdapter';

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const elasticClient = createElasticsearchClient(env.elasticsearchNode);

  await ensureLogIndex(elasticClient, env.elasticsearchIndex);

  const elasticSink = new ElasticsearchLogSink(elasticClient, env.elasticsearchIndex);
  const logger = new PinoLoggerAdapter([elasticSink]);
  const repository = new ElasticsearchLogRepository(elasticClient, env.elasticsearchIndex);

  const createLogUseCase = new CreateLogUseCase(repository, logger);
  const getLogByIdUseCase = new GetLogByIdUseCase(repository, logger);
  const searchLogsUseCase = new SearchLogsUseCase(repository, logger);
  const deleteLogUseCase = new DeleteLogUseCase(repository, logger);

  const logController = new LogController(
    createLogUseCase,
    getLogByIdUseCase,
    searchLogsUseCase,
    deleteLogUseCase,
  );

  const app = createHttpServer({
    logger,
    logController,
  });

  app.listen(env.port, () => {
    logger.info('server_started', {
      port: env.port,
      elasticsearchNode: env.elasticsearchNode,
      index: env.elasticsearchIndex,
      application: 'api',
      service: 'bootstrap',
    });
  });
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('failed_to_start', error);
  process.exit(1);
});
