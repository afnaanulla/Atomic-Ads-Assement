import { Router } from 'express';
import { AlertController } from '../controllers/AlertController';

export function createAlertRoutes(alertController: AlertController): Router {
  const router = Router();

  // Admin routes
  router.post('/', alertController.createAlert);
  router.put('/:id', alertController.updateAlert);
  router.get('/', alertController.getAllAlerts);
  router.get('/:id', alertController.getAlert);

  // User routes
  router.get('/user/my-alerts', alertController.getAlertsForUser);
  router.get('/user/preferences', alertController.getUserAlertPreferences);
  router.post('/:id/read', alertController.markAlertAsRead);
  router.post('/:id/unread', alertController.markAlertAsUnread);
  router.post('/:id/snooze', alertController.snoozeAlert);

  return router;
}