import { BaseRepository } from './BaseRepository';
import { Alert } from '../models/Alert';
import { Severity, AlertStatus, VisibilityType } from '../types/enums';

export class AlertRepository extends BaseRepository<Alert> {
  public async findByCreatedBy(createdBy: string): Promise<Alert[]> {
    return this.filterItems(alert => alert.createdBy === createdBy);
  }

  public async findBySeverity(severity: Severity): Promise<Alert[]> {
    return this.filterItems(alert => alert.severity === severity);
  }

  public async findByStatus(status: AlertStatus): Promise<Alert[]> {
    return this.filterItems(alert => alert.status === status);
  }

  public async findActiveAlerts(): Promise<Alert[]> {
    return this.filterItems(alert => alert.isActive());
  }

  public async findExpiredAlerts(): Promise<Alert[]> {
    return this.filterItems(alert => alert.isExpired());
  }

  public async findByVisibilityType(visibilityType: VisibilityType): Promise<Alert[]> {
    return this.filterItems(alert => alert.visibilityType === visibilityType);
  }

  public async findByTargetId(targetId: string): Promise<Alert[]> {
    return this.filterItems(alert => alert.targetIds.includes(targetId));
  }

  public async findAlertsForUser(userId: string, userTeamIds: string[]): Promise<Alert[]> {
    return this.filterItems(alert => {
      if (!alert.isActive()) return false;

      switch (alert.visibilityType) {
        case VisibilityType.ORGANIZATION:
          return true;
        case VisibilityType.TEAM:
          return userTeamIds.some(teamId => alert.targetIds.includes(teamId));
        case VisibilityType.USER:
          return alert.targetIds.includes(userId);
        default:
          return false;
      }
    });
  }

  public async findAlertsNeedingReminders(): Promise<Alert[]> {
    return this.filterItems(alert => 
      alert.isActive() && 
      alert.remindersEnabled
    );
  }
}