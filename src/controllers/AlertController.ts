import { Request, Response } from 'express';
import { AlertService } from '../services/AlertService';
import { CreateAlertRequest, UpdateAlertRequest } from '../types/interfaces';
import { AlertStatus, Severity, VisibilityType } from '../types/enums';

export class AlertController {
  constructor(private alertService: AlertService) {}

  public createAlert = async (req: Request, res: Response): Promise<void> => {
    try {
      const createdBy = req.headers['x-user-id'] as string;
      if (!createdBy) {
        res.status(401).json({ error: 'User ID is required' });
        return;
      }

      const alertRequest: CreateAlertRequest = req.body;
      
      // Basic validation
      if (!alertRequest.title || !alertRequest.message) {
        res.status(400).json({ error: 'Title and message are required' });
        return;
      }

      const alert = await this.alertService.createAlert(alertRequest, createdBy);
      res.status(201).json(alert.toJSON());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: message });
    }
  };

  public updateAlert = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const updatedBy = req.headers['x-user-id'] as string;
      
      if (!updatedBy) {
        res.status(401).json({ error: 'User ID is required' });
        return;
      }

      const updateRequest: UpdateAlertRequest = req.body;
      const alert = await this.alertService.updateAlert(id, updateRequest, updatedBy);
      
      res.json(alert.toJSON());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      const status = message.includes('not found') ? 404 : 400;
      res.status(status).json({ error: message });
    }
  };

  public getAlert = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const alert = await this.alertService.getAlert(id);
      
      if (!alert) {
        res.status(404).json({ error: 'Alert not found' });
        return;
      }

      res.json(alert.toJSON());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public getAllAlerts = async (req: Request, res: Response): Promise<void> => {
    try {
      const { severity, status, visibilityType } = req.query;
      
      let alerts = await this.alertService.getAllAlerts();
      
      // Apply filters
      if (severity) {
        alerts = alerts.filter(alert => alert.severity === severity);
      }
      if (status) {
        alerts = alerts.filter(alert => alert.status === status);
      }
      if (visibilityType) {
        alerts = alerts.filter(alert => alert.visibilityType === visibilityType);
      }

      const alertsJson = alerts.map(alert => alert.toJSON());
      res.json(alertsJson);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public getAlertsForUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) {
        res.status(401).json({ error: 'User ID is required' });
        return;
      }

      const alerts = await this.alertService.getAlertsForUser(userId);
      const alertsJson = alerts.map(alert => alert.toJSON());
      res.json(alertsJson);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public getUserAlertPreferences = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) {
        res.status(401).json({ error: 'User ID is required' });
        return;
      }

      const preferences = await this.alertService.getUserAlertPreferences(userId);
      const preferencesJson = preferences.map(pref => pref.toJSON());
      res.json(preferencesJson);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public markAlertAsRead = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.headers['x-user-id'] as string;
      
      if (!userId) {
        res.status(401).json({ error: 'User ID is required' });
        return;
      }

      await this.alertService.markAlertAsRead(userId, id);
      res.json({ success: true, message: 'Alert marked as read' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public markAlertAsUnread = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.headers['x-user-id'] as string;
      
      if (!userId) {
        res.status(401).json({ error: 'User ID is required' });
        return;
      }

      await this.alertService.markAlertAsUnread(userId, id);
      res.json({ success: true, message: 'Alert marked as unread' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public snoozeAlert = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.headers['x-user-id'] as string;
      
      if (!userId) {
        res.status(401).json({ error: 'User ID is required' });
        return;
      }

      await this.alertService.snoozeAlert(userId, id);
      res.json({ success: true, message: 'Alert snoozed for the day' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };
}