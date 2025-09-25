import { BaseRepository } from './BaseRepository';
import { NotificationDelivery } from '../models/NotificationDelivery';
import { DeliveryType, NotificationStatus } from '../types/enums';

export class NotificationDeliveryRepository extends BaseRepository<NotificationDelivery> {
  public async findByUserId(userId: string): Promise<NotificationDelivery[]> {
    return this.filterItems(delivery => delivery.userId === userId);
  }

  public async findByAlertId(alertId: string): Promise<NotificationDelivery[]> {
    return this.filterItems(delivery => delivery.alertId === alertId);
  }

  public async findByUserAndAlert(userId: string, alertId: string): Promise<NotificationDelivery[]> {
    return this.filterItems(delivery => 
      delivery.userId === userId && delivery.alertId === alertId
    );
  }

  public async findByDeliveryType(deliveryType: DeliveryType): Promise<NotificationDelivery[]> {
    return this.filterItems(delivery => delivery.deliveryType === deliveryType);
  }

  public async findByStatus(status: NotificationStatus): Promise<NotificationDelivery[]> {
    return this.filterItems(delivery => delivery.status === status);
  }

  public async findDeliveredNotifications(): Promise<NotificationDelivery[]> {
    return this.filterItems(delivery => delivery.isDelivered());
  }

  public async findReadNotifications(): Promise<NotificationDelivery[]> {
    return this.filterItems(delivery => delivery.isRead());
  }

  public async findFailedNotifications(): Promise<NotificationDelivery[]> {
    return this.filterItems(delivery => delivery.isFailed());
  }

  public async getLastDeliveryForUserAlert(userId: string, alertId: string): Promise<NotificationDelivery | null> {
    const deliveries = await this.findByUserAndAlert(userId, alertId);
    if (deliveries.length === 0) return null;
    
    return deliveries.sort((a, b) => b.sentAt.getTime() - a.sentAt.getTime())[0];
  }

  public async getDeliveryStats(): Promise<{
    total: number;
    delivered: number;
    read: number;
    failed: number;
    byType: Record<DeliveryType, number>;
  }> {
    const all = await this.findAll();
    const delivered = all.filter(d => d.isDelivered());
    const read = all.filter(d => d.isRead());
    const failed = all.filter(d => d.isFailed());

    const byType: Record<DeliveryType, number> = {
      [DeliveryType.IN_APP]: 0,
      [DeliveryType.EMAIL]: 0,
      [DeliveryType.SMS]: 0
    };

    all.forEach(delivery => {
      byType[delivery.deliveryType]++;
    });

    return {
      total: all.length,
      delivered: delivered.length,
      read: read.length,
      failed: failed.length,
      byType
    };
  }
}