import { Router } from 'express';
import { LogController } from '../controllers/LogController';

export function createLogRoutes(controller: LogController): Router {
  const router = Router();

  router.post('/', controller.create);
  router.get('/', controller.search);
  router.get('/:id', controller.findById);
  router.delete('/:id', controller.delete);

  return router;
}
