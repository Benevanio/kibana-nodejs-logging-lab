# kibana-nodejs-logging-lab

Laboratório de observabilidade utilizando Node.js + TypeScript + Docker + Elastic Stack (Kibana), aplicando Clean Architecture, logs estruturados e boas práticas de monitoramento de aplicações.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![Elasticsearch](https://img.shields.io/badge/Elasticsearch-005571?style=for-the-badge&logo=elasticsearch&logoColor=white)
![Kibana](https://img.shields.io/badge/Kibana-005571?style=for-the-badge&logo=kibana&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)
![Pino](https://img.shields.io/badge/Pino-000000?style=for-the-badge&logo=pino&logoColor=white)

> Laboratório de estudo: uma API de logs com Clean Architecture, persistência no Elasticsearch e visualização no Kibana. Não é um sistema pronto para produção — o ambiente Docker usa Elasticsearch/Kibana 7.9.2 sem autenticação, apenas para uso local.

## O que o projeto faz

- **API HTTP de logs** (Express 5) com os endpoints:
  - `GET /health` — verificação de saúde;
  - `POST /logs` — cria um log (responde `201` com o `id`);
  - `GET /logs/:id` — busca um log por id (`404` se não existir);
  - `GET /logs` — pesquisa com filtros (`application`, `service`, `level`, `from`, `to`, `text`) e paginação (`page`, `size`, padrão 10, máximo 100);
  - `DELETE /logs/:id` — exclui um log (responde `204`; buscar depois retorna `404`).
- **Persistência no Elasticsearch:** na inicialização, a API conecta no Elasticsearch e cria o índice automaticamente quando ele não existe (índice padrão `application_logs`).
- **Logs estruturados:** o logger usa Pino para o console e um *sink* para o Elasticsearch, desacoplado por adaptador — a aplicação não fica acoplada ao Elasticsearch para logging.
- **Clean Architecture com injeção manual de dependências:** `src/index.ts` (composition root) conecta use cases, repositório e logger.
- **Testes:** unitários (Jest + ts-jest + Supertest) e de integração contra um Elasticsearch real.

## Tecnologias

- **Runtime:** Node.js (recomendado 22+ conforme o README original — não há campo `engines` no `package.json`)
- **Linguagem:** TypeScript 5.9
- **HTTP:** Express 5.1
- **Busca e logs:** Elasticsearch 7.9.2 (Docker) com o cliente `@elastic/elasticsearch` 7.17, Kibana 7.9.2
- **Logger:** Pino 9
- **Configuração:** `dotenv`
- **Testes:** Jest 29 + ts-jest, Supertest
- **Qualidade:** ESLint 9, Prettier 3, Husky 9
- **Gerenciador de pacotes:** Yarn 4.18 (`packageManager: yarn@4.18.0`)

## Pré-requisitos

- [Node.js](https://nodejs.org/) (recomendado: 22+)
- [Yarn](https://yarnpkg.com/) 4.x
- [Docker](https://www.docker.com/) e Docker Compose (para o Elasticsearch + Kibana)

## Como rodar

### 1. Clonar o repositório

```bash
git clone https://github.com/Benevanio/kibana-nodejs-logging-lab.git
cd kibana-nodejs-logging-lab
```

### 2. Subir o Elasticsearch + Kibana

```bash
docker compose up -d
```

Validação rápida:

```bash
curl http://localhost:9200
curl http://localhost:5601
```

O `docker-compose.yaml` sobe Elasticsearch 7.9.2 na porta `9200` (e `9300`) e Kibana 7.9.2 na porta `5601`, em modo single-node, sem autenticação (uso local apenas).

### 3. Configurar as variáveis de ambiente

Crie o `.env` a partir do exemplo:

```bash
cp .env.example .env
```

Conteúdo do `.env.example`:

```env
PORT=3000
ELASTICSEARCH_NODE=http://localhost:9200
ELASTICSEARCH_INDEX=application_logs
```

### 4. Instalar as dependências

```bash
yarn install
```

### 5. Rodar em modo desenvolvimento

```bash
yarn dev
```

A API sobe em `http://localhost:3000` (porta definida em `PORT` no `.env`).

### Build e start (produção)

```bash
yarn build
yarn start
```

Outros comandos úteis:

```bash
yarn typecheck   # tsc --noEmit
yarn lint        # eslint .
yarn format      # prettier --write .
```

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

Exemplo de corpo:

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

Parâmetros suportados: `application`, `service`, `level`, `from` (data ISO), `to` (data ISO), `text` (busca textual em `message`), `page` (padrão 1) e `size` (padrão 10, máximo 100).

### Excluir log

```http
DELETE /logs/:id
```

## Exemplos de requisição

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

Há também uma coleção do Postman no repositório ([`Log-Lab.postman_collection.json`](Log-Lab.postman_collection.json), variável `baseUrl` = `http://localhost:3000`) com os fluxos de health, create, get by id, search e delete (incluindo o teste de `404` após a exclusão).

## Testes

Rodar testes unitários:

```bash
yarn test
```

Rodar testes de integração (usa Elasticsearch real — suba o `docker compose` antes):

```bash
yarn test:integration
```

Os testes de integração criam um índice temporário, inserem documentos, consultam por id e por busca textual, removem os documentos e removem o índice ao finalizar.

## Estrutura

```text
kibana-nodejs-logging-lab/
├── docker-compose.yaml          # Elasticsearch 7.9.2 + Kibana 7.9.2 (single-node)
├── .env.example                 # PORT, ELASTICSEARCH_NODE, ELASTICSEARCH_INDEX
├── Log-Lab.postman_collection.json
├── jest.config.ts
├── package.json
├── LICENSE
├── src/
│   ├── index.ts                 # Composition root: conecta dependências e sobe o servidor
│   ├── domain/
│   │   ├── entities/            # LogDocument
│   │   ├── repositories/        # Contrato LogRepository
│   │   └── errors/              # DomainError, NotFoundError, ValidationError
│   ├── application/
│   │   ├── usecases/            # CreateLog, GetLogById, SearchLogs, DeleteLog
│   │   ├── dto/                 # CreateLogDTO, SearchLogsDTO
│   │   └── services/            # AppLogger
│   ├── infrastructure/
│   │   ├── elasticsearch/       # Cliente, ensureLogIndex, mapping, repositório, sink
│   │   └── http/                # Servidor Express, rotas, LogController, errorHandler
│   └── shared/
│       ├── env/                 # Carregamento e validação do .env
│       └── logger/              # PinoLoggerAdapter, contrato LogSink
└── tests/
    ├── unit/                    # Use cases, repositório e controller
    └── integration/
        └── elasticsearch/       # Repositório contra Elasticsearch real
```

## Como a Clean Architecture foi aplicada

- **Domain:** regras centrais, entidade e contratos, sem dependência de bibliotecas externas.
- **Application:** use cases orquestram as regras de negócio e dependem apenas de contratos.
- **Infrastructure:** implementações concretas (Elasticsearch, Express, logger sink).
- **Composition Root:** `src/index.ts` conecta as dependências manualmente.

## Elasticsearch no projeto

No startup da API:

1. conecta no Elasticsearch;
2. verifica se o índice existe;
3. cria o índice automaticamente quando necessário.

Índice padrão: `application_logs`. Mapping aplicado: `application` (keyword), `service` (keyword), `level` (keyword), `message` (text), `userId` (keyword), `createdAt` (date), `metadata` (object).

## Logger e desacoplamento

O logger usa Pino para console e um sink para Elasticsearch:

- Adaptador: `src/shared/logger/PinoLoggerAdapter.ts`
- Contrato de sink: `src/shared/logger/LogSink.ts`
- Implementação: `src/infrastructure/elasticsearch/ElasticsearchLogSink.ts`

## Como contribuir

1. Faça um fork do repositório.
2. Crie uma branch para a sua mudança (`git checkout -b minha-mudanca`).
3. Faça commit das alterações (`git commit -m "Descreva a mudança"`).
4. Envie para o seu fork (`git push origin minha-mudanca`) e abra um Pull Request.

Sugestões bem-vindas: atualizar o Elastic Stack para uma versão com suporte e autenticação, alinhar a versão do cliente com a do servidor e documentar a versão mínima do Node.js no `package.json` (`engines`).

## Licença

[MIT](https://choosealicense.com/licenses/mit/) — veja o arquivo [`LICENSE`](LICENSE).

## Autor

- [Benevanio Santos](https://github.com/Benevanio) — [LinkedIn](https://www.linkedin.com/in/bene-tesla/) · [Portfólio](https://bene-teslav1.vercel.app/) · [Instagram](https://www.instagram.com/bene_tesla/)

## Referências

- [Elasticsearch](https://www.elastic.co/guide/en/elasticsearch/reference/7.9/index.html)
- [Kibana](https://www.elastic.co/guide/en/kibana/7.9/index.html)
- [Pino](https://getpino.io/)
- [Express](https://expressjs.com/)
- [Jest](https://jestjs.io/)
