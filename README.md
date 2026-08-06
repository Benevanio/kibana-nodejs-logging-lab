# Elasticsearch + Clean Architecture Lab

Projeto de referencia para integracao entre Node.js/TypeScript e Elasticsearch 7.9.2 usando Clean Architecture.

## Objetivo

Demonstrar:

- separacao clara entre Domain, Application e Infrastructure
- inversao de dependencia com injecao manual
- integracao real com Elasticsearch
- testes unitarios e de integracao
- logger desacoplado usando adapter

## Stack

- Node.js 22+
- TypeScript
- Express
- @elastic/elasticsearch
- Jest + ts-jest
- Supertest
- ESLint + Prettier
- dotenv
- Pino

## Subindo o ambiente Elasticsearch + Kibana

Use o arquivo [docker-compose.yaml](docker-compose.yaml):

```bash
docker compose up -d
```

Validacao rapida:

```bash
curl http://localhost:9200
curl http://localhost:5601
```

## Configuracao

Crie seu .env a partir do exemplo [.env.example](.env.example):

```env
PORT=3000
ELASTICSEARCH_NODE=http://localhost:9200
ELASTICSEARCH_INDEX=application_logs
```

## Como executar o projeto

Instalar dependencias:

```bash
yarn install
```

Rodar em modo desenvolvimento:

```bash
yarn dev
```

Build e start:

```bash
yarn build
yarn start
```

## Testes

Rodar testes unitarios:

```bash
yarn test
```

Rodar testes de integracao (usa Elasticsearch real):

```bash
yarn test:integration
```

Os testes de integracao:

- criam indice temporario
- inserem documentos
- consultam por id e busca textual
- removem documentos
- removem indice ao finalizar

## Endpoints

### Health

```http
GET /health
```

### Criar log

```http
POST /logs
Content-Type: application/json
```

Body exemplo:

```json
{
	"application": "checkout",
	"level": "INFO",
	"message": "payment approved",
	"service": "payments",
	"userId": "user-123",
	"metadata": {
		"orderId": "ord-1"
	}
}
```

### Buscar por id

```http
GET /logs/:id
```

### Pesquisar logs

```http
GET /logs?application=&service=&level=&from=&to=&text=&page=&size=
```

Parametros suportados:

- application
- service
- level
- from (ISO date)
- to (ISO date)
- text (full text em message)
- page (default 1)
- size (default 10, max 100)

### Excluir log

```http
DELETE /logs/:id
```

## Exemplos de requisicao

Criar:

```bash
curl -X POST http://localhost:3000/logs \
	-H "Content-Type: application/json" \
	-d '{
		"application":"checkout",
		"level":"INFO",
		"message":"payment approved",
		"service":"payments",
		"userId":"user-123",
		"metadata":{"orderId":"ord-1"}
	}'
```

Buscar por texto:

```bash
curl "http://localhost:3000/logs?text=payment&page=1&size=10"
```

Excluir:

```bash
curl -X DELETE http://localhost:3000/logs/<ID>
```

## Estrutura da arquitetura

```text
src/
	domain/
		entities/
		repositories/
		errors/
	application/
		usecases/
		dto/
		services/
	infrastructure/
		elasticsearch/
			mappings/
			repositories/
		http/
			controllers/
			routes/
	shared/
		env/
		logger/
	index.ts
```

## Como a Clean Architecture foi aplicada

- Domain: regras centrais, entidade e contratos (sem dependencia de libs externas).
- Application: use cases orquestram regras de negocio e dependem apenas de contratos.
- Infrastructure: implementacoes concretas (Elasticsearch, Express, logger sink).
- Composition Root: [src/index.ts](src/index.ts) conecta as dependencias manualmente.

## Elasticsearch no projeto

No startup da API:

1. conecta no Elasticsearch
2. verifica se o indice existe
3. cria indice automaticamente quando necessario

Indice padrao: application_logs

Mapping aplicado:

- application: keyword
- service: keyword
- level: keyword
- message: text
- userId: keyword
- createdAt: date
- metadata: object

## Logger e desacoplamento

O logger usa Pino para console e um sink para Elasticsearch.

- Adapter: [src/shared/logger/PinoLoggerAdapter.ts](src/shared/logger/PinoLoggerAdapter.ts)
- Contrato de sink: [src/shared/logger/LogSink.ts](src/shared/logger/LogSink.ts)
- Implementacao ES: [src/infrastructure/elasticsearch/ElasticsearchLogSink.ts](src/infrastructure/elasticsearch/ElasticsearchLogSink.ts)

Dessa forma, a aplicacao nao fica acoplada ao Elasticsearch para logging.

## Decisoes arquiteturais

- injecao de dependencia manual para manter simplicidade e transparencia
- contratos no dominio para preservar isolamento
- validacao de entrada nos use cases
- tratamento de erros centralizado no middleware HTTP
- paginacao e ordenacao por data no repositorio Elasticsearch
