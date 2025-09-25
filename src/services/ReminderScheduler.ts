import * as cron from 'node-cron';
import { AlertService } from './AlertService';

export class ReminderScheduler {
  private isRunning: boolean = false;
  private task: cron.ScheduledTask | null = null;

  constructor(private alertService: AlertService) {}

  public start(): void {
    if (this.isRunning) {
      console.log('Reminder scheduler is already running');
      return;
    }

    // Schedule to run every 2 hours (at :00 minutes of even hours)
    this.task = cron.schedule('0 */2 * * *', async () => {
      console.log('⏰ Running reminder process...');
      try {
        await this.alertService.processReminders();
        console.log('✅ Reminder process completed successfully');
      } catch (error) {
        console.error('❌ Error during reminder process:', error);
      }
    }, {
      scheduled: false,
      timezone: 'UTC'
    });

    this.task.start();
    this.isRunning = true;
    console.log('📅 Reminder scheduler started - reminders will be sent every 2 hours');
  }

  public stop(): void {
    if (!this.isRunning) {
      console.log('Reminder scheduler is not running');
      return;
    }

    if (this.task) {
      this.task.stop();
      this.task = null;
    }

    this.isRunning = false;
    console.log('🛑 Reminder scheduler stopped');
  }

  public isActive(): boolean {
    return this.isRunning;
  }

  public async runOnce(): Promise<void> {
    console.log('⏰ Running reminder process manually...');
    try {
      await this.alertService.processReminders();
      console.log('✅ Manual reminder process completed successfully');
    } catch (error) {
      console.error('❌ Error during manual reminder process:', error);
      throw error;
    }
  }

  public getStatus(): {
    isRunning: boolean;
    nextRun: Date | null;
  } {
    return {
      isRunning: this.isRunning,
      nextRun: this.task ? this.getNextRunTime() : null
    };
  }

  private getNextRunTime(): Date {
    // Calculate next even hour
    const now = new Date();
    const nextRun = new Date(now);
    
    // Set to next even hour
    let nextHour = now.getHours();
    if (nextHour % 2 === 1) {
      nextHour += 1;
    } else {
      nextHour += 2;
    }
    
    if (nextHour >= 24) {
      nextRun.setDate(nextRun.getDate() + 1);
      nextHour = nextHour % 24;
    }
    
    nextRun.setHours(nextHour, 0, 0, 0);
    return nextRun;
  }
}