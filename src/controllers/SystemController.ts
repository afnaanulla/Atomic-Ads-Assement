import { Request, Response } from 'express';
import { ReminderScheduler } from '../services/ReminderScheduler';
import { NotificationService } from '../services/NotificationService';

export class SystemController {
  constructor(
    private reminderScheduler: ReminderScheduler,
    private notificationService: NotificationService
  ) {}

  public getSystemStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const schedulerStatus = this.reminderScheduler.getStatus();
      const channelAvailability = await this.notificationService.getChannelAvailability();
      const availableChannels = this.notificationService.getAvailableChannels();

      res.json({
        scheduler: schedulerStatus,
        notifications: {
          availableChannels,
          channelAvailability
        },
        system: {
          uptime: process.uptime(),
          memory: process.memoryUsage(),
          version: process.version
        }
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public startScheduler = async (req: Request, res: Response): Promise<void> => {
    try {
      this.reminderScheduler.start();
      res.json({ success: true, message: 'Reminder scheduler started' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public stopScheduler = async (req: Request, res: Response): Promise<void> => {
    try {
      this.reminderScheduler.stop();
      res.json({ success: true, message: 'Reminder scheduler stopped' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };

  public triggerReminders = async (req: Request, res: Response): Promise<void> => {
    try {
      await this.reminderScheduler.runOnce();
      res.json({ success: true, message: 'Reminders triggered manually' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  };
}