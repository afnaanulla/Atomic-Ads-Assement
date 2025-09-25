import { DeliveryType } from '../../types/enums';
import { Alert } from '../../models/Alert';
import { User } from '../../models/User';

export interface INotificationChannel {
  readonly type: DeliveryType;
  deliver(alert: Alert, user: User): Promise<boolean>;
  isAvailable(): Promise<boolean>;
}

export abstract class BaseNotificationChannel implements INotificationChannel {
  public abstract readonly type: DeliveryType;

  public abstract deliver(alert: Alert, user: User): Promise<boolean>;

  public async isAvailable(): Promise<boolean> {
    return true; // Override in specific implementations if needed
  }

  protected formatMessage(alert: Alert, user: User): string {
    return `[${alert.severity.toUpperCase()}] ${alert.title}\n\n${alert.message}`;
  }

  protected async simulateDelay(minMs: number = 100, maxMs: number = 500): Promise<void> {
    const delay = Math.random() * (maxMs - minMs) + minMs;
    return new Promise(resolve => setTimeout(resolve, delay));
  }
}