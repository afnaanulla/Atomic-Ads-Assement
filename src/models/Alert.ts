import { IAlert } from '../types/interfaces';
import { Severity, DeliveryType, AlertStatus, VisibilityType } from '../types/enums';

export class Alert implements IAlert {
  public readonly id: string;
  public title: string;
  public message: string;
  public severity: Severity;
  public deliveryTypes: DeliveryType[];
  public reminderFrequencyHours: number;
  public startTime: Date;
  public expiryTime?: Date;
  public visibilityType: VisibilityType;
  public targetIds: string[];
  public readonly createdBy: string;
  public status: AlertStatus;
  public remindersEnabled: boolean;
  public readonly createdAt: Date;
  public updatedAt: Date;

  constructor(
    id: string,
    title: string,
    message: string,
    severity: Severity,
    createdBy: string,
    visibilityType: VisibilityType,
    targetIds: string[],
    deliveryTypes: DeliveryType[] = [DeliveryType.IN_APP],
    reminderFrequencyHours: number = 2,
    startTime: Date = new Date(),
    expiryTime?: Date,
    remindersEnabled: boolean = true
  ) {
    this.id = id;
    this.title = title;
    this.message = message;
    this.severity = severity;
    this.createdBy = createdBy;
    this.visibilityType = visibilityType;
    this.targetIds = [...targetIds];
    this.deliveryTypes = [...deliveryTypes];
    this.reminderFrequencyHours = reminderFrequencyHours;
    this.startTime = startTime;
    this.expiryTime = expiryTime;
    this.remindersEnabled = remindersEnabled;
    this.status = AlertStatus.ACTIVE;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  public updateTitle(title: string): void {
    this.title = title;
    this.updatedAt = new Date();
  }

  public updateMessage(message: string): void {
    this.message = message;
    this.updatedAt = new Date();
  }

  public updateSeverity(severity: Severity): void {
    this.severity = severity;
    this.updatedAt = new Date();
  }

  public updateDeliveryTypes(deliveryTypes: DeliveryType[]): void {
    this.deliveryTypes = [...deliveryTypes];
    this.updatedAt = new Date();
  }

  public updateReminderFrequency(hours: number): void {
    if (hours > 0) {
      this.reminderFrequencyHours = hours;
      this.updatedAt = new Date();
    }
  }

  public updateVisibility(visibilityType: VisibilityType, targetIds: string[]): void {
    this.visibilityType = visibilityType;
    this.targetIds = [...targetIds];
    this.updatedAt = new Date();
  }

  public setExpiry(expiryTime: Date): void {
    this.expiryTime = expiryTime;
    this.updatedAt = new Date();
  }

  public enableReminders(): void {
    this.remindersEnabled = true;
    this.updatedAt = new Date();
  }

  public disableReminders(): void {
    this.remindersEnabled = false;
    this.updatedAt = new Date();
  }

  public archive(): void {
    this.status = AlertStatus.ARCHIVED;
    this.updatedAt = new Date();
  }

  public activate(): void {
    this.status = AlertStatus.ACTIVE;
    this.updatedAt = new Date();
  }

  public isActive(): boolean {
    const now = new Date();
    return (
      this.status === AlertStatus.ACTIVE &&
      this.startTime <= now &&
      (!this.expiryTime || this.expiryTime > now)
    );
  }

  public isExpired(): boolean {
    if (!this.expiryTime) return false;
    return this.expiryTime <= new Date();
  }

  public shouldSendReminder(lastSentTime?: Date): boolean {
    if (!this.remindersEnabled || !this.isActive()) {
      return false;
    }

    if (!lastSentTime) {
      return true; // First time sending
    }

    const hoursSinceLastSent = (Date.now() - lastSentTime.getTime()) / (1000 * 60 * 60);
    return hoursSinceLastSent >= this.reminderFrequencyHours;
  }

  public toJSON(): IAlert {
    return {
      id: this.id,
      title: this.title,
      message: this.message,
      severity: this.severity,
      deliveryTypes: [...this.deliveryTypes],
      reminderFrequencyHours: this.reminderFrequencyHours,
      startTime: this.startTime,
      expiryTime: this.expiryTime,
      visibilityType: this.visibilityType,
      targetIds: [...this.targetIds],
      createdBy: this.createdBy,
      status: this.status,
      remindersEnabled: this.remindersEnabled,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}