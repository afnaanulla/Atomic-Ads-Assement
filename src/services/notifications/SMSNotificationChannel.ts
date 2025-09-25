import { BaseNotificationChannel } from './INotificationChannel';
import { DeliveryType } from '../../types/enums';
import { Alert } from '../../models/Alert';
import { User } from '../../models/User';

export class SMSNotificationChannel extends BaseNotificationChannel {
  public readonly type = DeliveryType.SMS;

  public async deliver(alert: Alert, user: User): Promise<boolean> {
    try {
      // Simulate SMS sending processing
      await this.simulateDelay(150, 800);
      
      const message = this.formatSMSMessage(alert, user);
      
      console.log(`📱 SMS notification sent to ${user.name} (${user.email})`);
      console.log(`   Message: ${message}`);
      
      // Simulate occasional SMS failures
      if (Math.random() < 0.08) { // 8% failure rate (higher than email)
        throw new Error('SMS gateway temporarily unavailable');
      }
      
      return true;
    } catch (error) {
      console.error(`Failed to send SMS notification to ${user.email}:`, error);
      return false;
    }
  }

  public async isAvailable(): Promise<boolean> {
    // Simulate SMS service availability check
    return Math.random() > 0.05; // 95% availability
  }

  private formatSMSMessage(alert: Alert, user: User): string {
    const maxLength = 160; // Standard SMS length
    const prefix = `[${alert.severity.toUpperCase()}] `;
    const suffix = ` - Alert Platform`;
    const availableLength = maxLength - prefix.length - suffix.length;
    
    let content = `${alert.title}: ${alert.message}`;
    if (content.length > availableLength) {
      content = content.substring(0, availableLength - 3) + '...';
    }
    
    return `${prefix}${content}${suffix}`;
  }
}