import dotenv from 'dotenv';

dotenv.config();

export interface AppEnv {
  port: number;
  elasticsearchNode: string;
  elasticsearchIndex: string;
}

export function loadEnv(): AppEnv {
  const port = Number(process.env.PORT ?? 3000);
  const elasticsearchNode = process.env.ELASTICSEARCH_NODE ?? 'http://localhost:9200';
  const elasticsearchIndex = process.env.ELASTICSEARCH_INDEX ?? 'application_logs';

  if (Number.isNaN(port) || port <= 0) {
    throw new Error('PORT must be a valid number');
  }

  return {
    port,
    elasticsearchNode,
    elasticsearchIndex,
  };
}
