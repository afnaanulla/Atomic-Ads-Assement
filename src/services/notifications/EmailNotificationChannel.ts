import { BaseNotificationChannel } from './INotificationChannel';
import { DeliveryType } from '../../types/enums';
import { Alert } from '../../models/Alert';
import { User } from '../../models/User';

export class EmailNotificationChannel extends BaseNotificationChannel {
  public readonly type = DeliveryType.EMAIL;

  public async deliver(alert: Alert, user: User): Promise<boolean> {
    try {
      // Simulate email sending processing
      await this.simulateDelay(200, 1000);
      
      const subject = `[${alert.severity.toUpperCase()}] ${alert.title}`;
      const body = this.formatEmailBody(alert, user);
      
      console.log(`📧 Email notification sent to ${user.name} (${user.email})`);
      console.log(`   Subject: ${subject}`);
      console.log(`   Body: ${body.substring(0, 200)}...`);
      
      // Simulate occasional email failures
      if (Math.random() < 0.05) { // 5% failure rate
        throw new Error('SMTP server temporarily unavailable');
      }
      
      return true;
    } catch (error) {
      console.error(`Failed to send email notification to ${user.email}:`, error);
      return false;
    }
  }

  public async isAvailable(): Promise<boolean> {
    // Simulate email service availability check
    return Math.random() > 0.02; // 98% availability
  }

  private formatEmailBody(alert: Alert, user: User): string {
    return `
Dear ${user.name},

You have received a new ${alert.severity} alert:

${alert.title}

${alert.message}

---
This is an automated notification from the Alerting Platform.
If you would like to snooze this alert, please log in to the dashboard.

Alert ID: ${alert.id}
Sent at: ${new Date().toISOString()}
    `.trim();
  }
}