import express from 'express';
import request from 'supertest';
import { LogDocument } from '../../../../src/domain/entities/LogDocument';
import { LogController } from '../../../../src/infrastructure/http/controllers/LogController';
import { errorHandler } from '../../../../src/infrastructure/http/errorHandler';
import { createLogRoutes } from '../../../../src/infrastructure/http/routes/logRoutes';

describe('LogController', () => {
  const sampleLog = new LogDocument({
    id: '1',
    application: 'api',
    level: 'INFO',
    message: 'hello',
    service: 'gateway',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
  });

  function buildApp() {
    const createLogUseCase = { execute: jest.fn(async () => sampleLog) };
    const getLogByIdUseCase = { execute: jest.fn(async () => sampleLog) };
    const searchLogsUseCase = {
      execute: jest.fn(async () => ({
        items: [sampleLog],
        total: 1,
        page: 1,
        size: 10,
      })),
    };
    const deleteLogUseCase = { execute: jest.fn(async () => undefined) };

    const controller = new LogController(
      createLogUseCase as any,
      getLogByIdUseCase as any,
      searchLogsUseCase as any,
      deleteLogUseCase as any,
    );

    const app = express();
    app.use(express.json());
    app.use('/logs', createLogRoutes(controller));
    app.use(errorHandler);

    return { app, createLogUseCase, getLogByIdUseCase, searchLogsUseCase, deleteLogUseCase };
  }

  it('POST /logs should create a log', async () => {
    const { app, createLogUseCase } = buildApp();

    const response = await request(app).post('/logs').send({
      application: 'api',
      level: 'INFO',
      message: 'hello',
      service: 'gateway',
    });

    expect(response.status).toBe(201);
    expect(createLogUseCase.execute).toHaveBeenCalledTimes(1);
  });

  it('GET /logs/:id should fetch a log', async () => {
    const { app, getLogByIdUseCase } = buildApp();

    const response = await request(app).get('/logs/1');

    expect(response.status).toBe(200);
    expect(getLogByIdUseCase.execute).toHaveBeenCalledWith('1');
  });

  it('DELETE /logs/:id should delete a log', async () => {
    const { app, deleteLogUseCase } = buildApp();

    const response = await request(app).delete('/logs/1');

    expect(response.status).toBe(204);
    expect(deleteLogUseCase.execute).toHaveBeenCalledWith('1');
  });
});
