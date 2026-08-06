import express, { Express } from 'express';
import { AppLogger } from '../../application/services/AppLogger';
import { errorHandler } from './errorHandler';
import { LogController } from './controllers/LogController';
import { createLogRoutes } from './routes/logRoutes';

export interface HttpServerDependencies {
  logger: AppLogger;
  logController: LogController;
}

export function createHttpServer(dependencies: HttpServerDependencies): Express {
  const app = express();

  app.use(express.json());

  app.use((req, res, next) => {
    const startedAt = Date.now();

    res.on('finish', () => {
      dependencies.logger.info('http_request', {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs: Date.now() - startedAt,
        application: 'api',
        service: 'http',
      });
    });

    next();
  });

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/logs', createLogRoutes(dependencies.logController));
  app.use(errorHandler);

  return app;
}
