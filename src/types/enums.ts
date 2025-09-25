export enum Severity {
  INFO = 'info',
  WARNING = 'warning',
  CRITICAL = 'critical'
}

export enum DeliveryType {
  IN_APP = 'in-app',
  EMAIL = 'email',
  SMS = 'sms'
}

export enum AlertStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  ARCHIVED = 'archived'
}

export enum VisibilityType {
  ORGANIZATION = 'organization',
  TEAM = 'team',
  USER = 'user'
}

export enum NotificationStatus {
  PENDING = 'pending',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed'
}

export enum UserAlertState {
  UNREAD = 'unread',
  READ = 'read',
  SNOOZED = 'snoozed'
}