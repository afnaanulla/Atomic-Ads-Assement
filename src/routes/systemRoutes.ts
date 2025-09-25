import { Router } from 'express';
import { SystemController } from '../controllers/SystemController';

export function createSystemRoutes(systemController: SystemController): Router {
  const router = Router();

  router.get('/status', systemController.getSystemStatus);
  router.post('/scheduler/start', systemController.startScheduler);
  router.post('/scheduler/stop', systemController.stopScheduler);
  router.post('/reminders/trigger', systemController.triggerReminders);

  return router;
}