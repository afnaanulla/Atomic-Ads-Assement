import { IUserAlertPreference } from '../types/interfaces';
import { UserAlertState } from '../types/enums';

export class UserAlertPreference implements IUserAlertPreference {
  public readonly id: string;
  public readonly userId: string;
  public readonly alertId: string;
  public state: UserAlertState;
  public lastSnoozedAt?: Date;
  public snoozedUntil?: Date;
  public readAt?: Date;
  public readonly createdAt: Date;
  public updatedAt: Date;

  constructor(
    id: string,
    userId: string,
    alertId: string,
    state: UserAlertState = UserAlertState.UNREAD
  ) {
    this.id = id;
    this.userId = userId;
    this.alertId = alertId;
    this.state = state;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  public markAsRead(): void {
    this.state = UserAlertState.READ;
    this.readAt = new Date();
    this.updatedAt = new Date();
  }

  public markAsUnread(): void {
    this.state = UserAlertState.UNREAD;
    this.readAt = undefined;
    this.updatedAt = new Date();
  }

  public snoozeForDay(): void {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0); // Start of next day

    this.state = UserAlertState.SNOOZED;
    this.lastSnoozedAt = now;
    this.snoozedUntil = tomorrow;
    this.updatedAt = now;
  }

  public isSnoozed(): boolean {
    if (this.state !== UserAlertState.SNOOZED || !this.snoozedUntil) {
      return false;
    }
    return new Date() < this.snoozedUntil;
  }

  public resetSnooze(): void {
    if (this.isSnoozed() && this.snoozedUntil && new Date() >= this.snoozedUntil) {
      this.state = UserAlertState.UNREAD;
      this.updatedAt = new Date();
    }
  }

  public isRead(): boolean {
    return this.state === UserAlertState.READ;
  }

  public canReceiveReminder(): boolean {
    return !this.isSnoozed() && this.state !== UserAlertState.READ;
  }

  public toJSON(): IUserAlertPreference {
    return {
      id: this.id,
      userId: this.userId,
      alertId: this.alertId,
      state: this.state,
      lastSnoozedAt: this.lastSnoozedAt,
      snoozedUntil: this.snoozedUntil,
      readAt: this.readAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}