import { INotificationChannel } from './notifications/INotificationChannel';
import { InAppNotificationChannel } from './notifications/InAppNotificationChannel';
import { EmailNotificationChannel } from './notifications/EmailNotificationChannel';
import { SMSNotificationChannel } from './notifications/SMSNotificationChannel';
import { DeliveryType } from '../types/enums';
import { Alert } from '../models/Alert';
import { User } from '../models/User';
import { NotificationDelivery } from '../models/NotificationDelivery';
import { NotificationDeliveryRepository } from '../repositories/NotificationDeliveryRepository';
import { UserAlertPreferenceRepository } from '../repositories/UserAlertPreferenceRepository';
import { v4 as uuidv4 } from 'uuid';

export class NotificationService {
  private channels: Map<DeliveryType, INotificationChannel> = new Map();

  constructor(
    private notificationDeliveryRepo: NotificationDeliveryRepository,
    private userAlertPrefRepo: UserAlertPreferenceRepository
  ) {
    this.initializeChannels();
  }

  private initializeChannels(): void {
    this.channels.set(DeliveryType.IN_APP, new InAppNotificationChannel());
    this.channels.set(DeliveryType.EMAIL, new EmailNotificationChannel());
    this.channels.set(DeliveryType.SMS, new SMSNotificationChannel());
  }

  public async sendNotification(
    alert: Alert, 
    user: User, 
    deliveryTypes: DeliveryType[] = [DeliveryType.IN_APP]
  ): Promise<boolean> {
    let anySuccess = false;

    for (const deliveryType of deliveryTypes) {
      const success = await this.sendSingleNotification(alert, user, deliveryType);
      if (success) {
        anySuccess = true;
      }
    }

    return anySuccess;
  }

  private async sendSingleNotification(
    alert: Alert,
    user: User,
    deliveryType: DeliveryType
  ): Promise<boolean> {
    const channel = this.channels.get(deliveryType);
    if (!channel) {
      console.error(`No channel available for delivery type: ${deliveryType}`);
      return false;
    }

    // Create delivery record
    const delivery = new NotificationDelivery(
      uuidv4(),
      alert.id,
      user.id,
      deliveryType
    );

    try {
      // Check if channel is available
      const isAvailable = await channel.isAvailable();
      if (!isAvailable) {
        delivery.markAsFailed(`${deliveryType} channel is currently unavailable`);
        await this.notificationDeliveryRepo.save(delivery);
        return false;
      }

      // Send the notification
      const success = await channel.deliver(alert, user);
      
      if (success) {
        delivery.markAsDelivered();
        await this.notificationDeliveryRepo.save(delivery);
        return true;
      } else {
        delivery.markAsFailed(`Failed to deliver via ${deliveryType}`);
        await this.notificationDeliveryRepo.save(delivery);
        return false;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      delivery.markAsFailed(`Exception during ${deliveryType} delivery: ${errorMessage}`);
      await this.notificationDeliveryRepo.save(delivery);
      return false;
    }
  }

  public async sendReminder(alert: Alert, user: User): Promise<boolean> {
    // Check if user can receive reminders for this alert
    const preference = await this.userAlertPrefRepo.findByUserAndAlert(user.id, alert.id);
    if (preference && !preference.canReceiveReminder()) {
      console.log(`User ${user.email} cannot receive reminder for alert ${alert.id} (snoozed or read)`);
      return false;
    }

    // Check if enough time has passed since last reminder
    const lastDelivery = await this.notificationDeliveryRepo.getLastDeliveryForUserAlert(user.id, alert.id);
    if (lastDelivery && !alert.shouldSendReminder(lastDelivery.sentAt)) {
      console.log(`Not enough time passed since last reminder for user ${user.email}, alert ${alert.id}`);
      return false;
    }

    console.log(`📔 Sending reminder for alert "${alert.title}" to ${user.email}`);
    return this.sendNotification(alert, user, alert.deliveryTypes);
  }

  public async markNotificationAsRead(userId: string, alertId: string): Promise<void> {
    const deliveries = await this.notificationDeliveryRepo.findByUserAndAlert(userId, alertId);
    for (const delivery of deliveries) {
      if (!delivery.isRead()) {
        delivery.markAsRead();
        await this.notificationDeliveryRepo.save(delivery);
      }
    }
  }

  public getAvailableChannels(): DeliveryType[] {
    return Array.from(this.channels.keys());
  }

  public async getChannelAvailability(): Promise<Record<DeliveryType, boolean>> {
    const availability: Record<DeliveryType, boolean> = {} as any;
    
    for (const [type, channel] of this.channels.entries()) {
      availability[type] = await channel.isAvailable();
    }
    
    return availability;
  }
}