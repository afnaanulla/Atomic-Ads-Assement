import { Request, Response } from 'express';
import { AnalyticsService } from '../services/AnalyticsService';

export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  public getSystemAnalytics = async (req: Request, res: Response): Promise<void> => {
    try {
      const analytics = await this.analyticsService.getSystemAnalytics();
      res.json(analytics);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public getAlertAnalytics = async (req: Request, res: Response): Promise<void> => {
    try {
      const { alertId } = req.params;
      const analytics = await this.analyticsService.getAlertAnalytics(alertId);
      res.json(analytics);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public getUserAnalytics = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) {
        res.status(401).json({ error: 'User ID is required' });
        return;
      }

      const analytics = await this.analyticsService.getUserAnalytics(userId);
      res.json(analytics);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public getDeliveryChannelAnalytics = async (req: Request, res: Response): Promise<void> => {
    try {
      const analytics = await this.analyticsService.getDeliveryChannelAnalytics();
      res.json(analytics);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };
}