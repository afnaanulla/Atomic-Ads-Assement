import { Router } from 'express';
import { AnalyticsController } from '../controllers/AnalyticsController';

export function createAnalyticsRoutes(analyticsController: AnalyticsController): Router {
  const router = Router();

  router.get('/system', analyticsController.getSystemAnalytics);
  router.get('/alert/:alertId', analyticsController.getAlertAnalytics);
  router.get('/user', analyticsController.getUserAnalytics);
  router.get('/delivery-channels', analyticsController.getDeliveryChannelAnalytics);

  return router;
}