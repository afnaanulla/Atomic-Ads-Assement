import { BaseNotificationChannel } from './INotificationChannel';
import { DeliveryType } from '../../types/enums';
import { Alert } from '../../models/Alert';
import { User } from '../../models/User';

export class InAppNotificationChannel extends BaseNotificationChannel {
  public readonly type = DeliveryType.IN_APP;

  public async deliver(alert: Alert, user: User): Promise<boolean> {
    try {
      // Simulate in-app notification processing
      await this.simulateDelay();
      
      console.log(`📱 In-App notification sent to ${user.name} (${user.email})`);
      console.log(`   Alert: ${alert.title}`);
      console.log(`   Severity: ${alert.severity}`);
      console.log(`   Message: ${alert.message.substring(0, 100)}...`);
      
      return true;
    } catch (error) {
      console.error(`Failed to send in-app notification to ${user.email}:`, error);
      return false;
    }
  }

  public async isAvailable(): Promise<boolean> {
    // In-app notifications are always available
    return true;
  }
}