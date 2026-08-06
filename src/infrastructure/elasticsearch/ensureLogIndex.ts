import { Client } from '@elastic/elasticsearch';
import { logIndexMapping } from './mappings/logMapping';

export async function ensureLogIndex(client: Client, index: string): Promise<void> {
  const existsResponse = await client.indices.exists({ index });
  const exists =
    typeof existsResponse.body === 'boolean'
      ? existsResponse.body
      : Boolean(existsResponse as unknown as boolean);

  if (!exists) {
    await client.indices.create({
      index,
      body: {
        mappings: logIndexMapping,
      },
    });
  }
}
