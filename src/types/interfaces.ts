import { Severity, DeliveryType, AlertStatus, VisibilityType, NotificationStatus, UserAlertState } from './enums';

export interface IUser {
  id: string;
  name: string;
  email: string;
  teamId?: string;
  isAdmin: boolean;
  createdAt: Date;
}

export interface ITeam {
  id: string;
  name: string;
  description?: string;
  memberIds: string[];
  createdAt: Date;
}

export interface IAlert {
  id: string;
  title: string;
  message: string;
  severity: Severity;
  deliveryTypes: DeliveryType[];
  reminderFrequencyHours: number;
  startTime: Date;
  expiryTime?: Date;
  visibilityType: VisibilityType;
  targetIds: string[]; // team IDs or user IDs based on visibility type
  createdBy: string; // admin user ID
  status: AlertStatus;
  remindersEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface INotificationDelivery {
  id: string;
  alertId: string;
  userId: string;
  deliveryType: DeliveryType;
  status: NotificationStatus;
  sentAt: Date;
  deliveredAt?: Date;
  readAt?: Date;
  errorMessage?: string;
}

export interface IUserAlertPreference {
  id: string;
  userId: string;
  alertId: string;
  state: UserAlertState;
  lastSnoozedAt?: Date;
  snoozedUntil?: Date;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAnalytics {
  totalAlertsCreated: number;
  totalAlertsDelivered: number;
  totalAlertsRead: number;
  alertsBySeverity: Record<Severity, number>;
  alertsSnoozedCount: number;
  averageReadTime: number; // in minutes
}

export interface CreateAlertRequest {
  title: string;
  message: string;
  severity: Severity;
  deliveryTypes: DeliveryType[];
  reminderFrequencyHours?: number;
  startTime?: Date;
  expiryTime?: Date;
  visibilityType: VisibilityType;
  targetIds: string[];
  remindersEnabled?: boolean;
}

export interface UpdateAlertRequest {
  title?: string;
  message?: string;
  severity?: Severity;
  deliveryTypes?: DeliveryType[];
  reminderFrequencyHours?: number;
  startTime?: Date;
  expiryTime?: Date;
  visibilityType?: VisibilityType;
  targetIds?: string[];
  remindersEnabled?: boolean;
  status?: AlertStatus;
}