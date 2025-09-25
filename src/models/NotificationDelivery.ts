import { INotificationDelivery } from '../types/interfaces';
import { DeliveryType, NotificationStatus } from '../types/enums';

export class NotificationDelivery implements INotificationDelivery {
  public readonly id: string;
  public readonly alertId: string;
  public readonly userId: string;
  public readonly deliveryType: DeliveryType;
  public status: NotificationStatus;
  public readonly sentAt: Date;
  public deliveredAt?: Date;
  public readAt?: Date;
  public errorMessage?: string;

  constructor(
    id: string,
    alertId: string,
    userId: string,
    deliveryType: DeliveryType
  ) {
    this.id = id;
    this.alertId = alertId;
    this.userId = userId;
    this.deliveryType = deliveryType;
    this.status = NotificationStatus.PENDING;
    this.sentAt = new Date();
  }

  public markAsDelivered(): void {
    this.status = NotificationStatus.DELIVERED;
    this.deliveredAt = new Date();
  }

  public markAsRead(): void {
    this.status = NotificationStatus.READ;
    this.readAt = new Date();
    
    if (!this.deliveredAt) {
      this.deliveredAt = this.readAt;
    }
  }

  public markAsFailed(errorMessage: string): void {
    this.status = NotificationStatus.FAILED;
    this.errorMessage = errorMessage;
  }

  public isDelivered(): boolean {
    return this.status === NotificationStatus.DELIVERED || this.status === NotificationStatus.READ;
  }

  public isRead(): boolean {
    return this.status === NotificationStatus.READ;
  }

  public isFailed(): boolean {
    return this.status === NotificationStatus.FAILED;
  }

  public getDeliveryTime(): number | null {
    if (!this.deliveredAt) return null;
    return this.deliveredAt.getTime() - this.sentAt.getTime();
  }

  public getReadTime(): number | null {
    if (!this.readAt || !this.deliveredAt) return null;
    return this.readAt.getTime() - this.deliveredAt.getTime();
  }

  public toJSON(): INotificationDelivery {
    return {
      id: this.id,
      alertId: this.alertId,
      userId: this.userId,
      deliveryType: this.deliveryType,
      status: this.status,
      sentAt: this.sentAt,
      deliveredAt: this.deliveredAt,
      readAt: this.readAt,
      errorMessage: this.errorMessage
    };
  }
}