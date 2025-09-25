import { Alert } from '../models/Alert';
import { User } from '../models/User';
import { Team } from '../models/Team';
import { UserAlertPreference } from '../models/UserAlertPreference';
import { AlertRepository } from '../repositories/AlertRepository';
import { UserRepository } from '../repositories/UserRepository';
import { TeamRepository } from '../repositories/TeamRepository';
import { UserAlertPreferenceRepository } from '../repositories/UserAlertPreferenceRepository';
import { NotificationService } from './NotificationService';
import { CreateAlertRequest, UpdateAlertRequest } from '../types/interfaces';
import { Severity, DeliveryType, AlertStatus, VisibilityType, UserAlertState } from '../types/enums';
import { v4 as uuidv4 } from 'uuid';

export class AlertService {
  constructor(
    private alertRepo: AlertRepository,
    private userRepo: UserRepository,
    private teamRepo: TeamRepository,
    private userAlertPrefRepo: UserAlertPreferenceRepository,
    private notificationService: NotificationService
  ) {}

  public async createAlert(request: CreateAlertRequest, createdBy: string): Promise<Alert> {
    // Validate creator is admin
    const creator = await this.userRepo.findById(createdBy);
    if (!creator || !creator.isAdmin) {
      throw new Error('Only admin users can create alerts');
    }

    // Validate target IDs based on visibility type
    await this.validateTargetIds(request.visibilityType, request.targetIds);

    // Create the alert
    const alert = new Alert(
      uuidv4(),
      request.title,
      request.message,
      request.severity,
      createdBy,
      request.visibilityType,
      request.targetIds,
      request.deliveryTypes || [DeliveryType.IN_APP],
      request.reminderFrequencyHours || 2,
      request.startTime || new Date(),
      request.expiryTime,
      request.remindersEnabled !== false
    );

    await this.alertRepo.save(alert);

    // Initialize user preferences for all eligible users
    await this.initializeUserPreferences(alert);

    // Send initial notifications if the alert is active
    if (alert.isActive()) {
      await this.sendAlertToEligibleUsers(alert);
    }

    return alert;
  }

  public async updateAlert(
    alertId: string, 
    request: UpdateAlertRequest, 
    updatedBy: string
  ): Promise<Alert> {
    // Validate updater is admin
    const updater = await this.userRepo.findById(updatedBy);
    if (!updater || !updater.isAdmin) {
      throw new Error('Only admin users can update alerts');
    }

    const alert = await this.alertRepo.findById(alertId);
    if (!alert) {
      throw new Error('Alert not found');
    }

    // Update alert properties
    if (request.title !== undefined) alert.updateTitle(request.title);
    if (request.message !== undefined) alert.updateMessage(request.message);
    if (request.severity !== undefined) alert.updateSeverity(request.severity);
    if (request.deliveryTypes !== undefined) alert.updateDeliveryTypes(request.deliveryTypes);
    if (request.reminderFrequencyHours !== undefined) alert.updateReminderFrequency(request.reminderFrequencyHours);
    if (request.expiryTime !== undefined) alert.setExpiry(request.expiryTime);
    if (request.remindersEnabled !== undefined) {
      if (request.remindersEnabled) {
        alert.enableReminders();
      } else {
        alert.disableReminders();
      }
    }
    if (request.status !== undefined) {
      if (request.status === AlertStatus.ARCHIVED) {
        alert.archive();
      } else if (request.status === AlertStatus.ACTIVE) {
        alert.activate();
      }
    }

    // Handle visibility changes
    if (request.visibilityType !== undefined && request.targetIds !== undefined) {
      await this.validateTargetIds(request.visibilityType, request.targetIds);
      alert.updateVisibility(request.visibilityType, request.targetIds);
      
      // Reinitialize user preferences if visibility changed
      await this.initializeUserPreferences(alert);
    }

    await this.alertRepo.save(alert);
    return alert;
  }

  public async getAlert(alertId: string): Promise<Alert | null> {
    return this.alertRepo.findById(alertId);
  }

  public async getAllAlerts(): Promise<Alert[]> {
    return this.alertRepo.findAll();
  }

  public async getAlertsForUser(userId: string): Promise<Alert[]> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Get user's team IDs
    const userTeamIds: string[] = [];
    if (user.teamId) {
      userTeamIds.push(user.teamId);
    }

    return this.alertRepo.findAlertsForUser(userId, userTeamIds);
  }

  public async getUserAlertPreferences(userId: string): Promise<UserAlertPreference[]> {
    return this.userAlertPrefRepo.findByUserId(userId);
  }

  public async markAlertAsRead(userId: string, alertId: string): Promise<void> {
    let preference = await this.userAlertPrefRepo.findByUserAndAlert(userId, alertId);
    
    if (!preference) {
      // Create preference if it doesn't exist
      preference = new UserAlertPreference(uuidv4(), userId, alertId, UserAlertState.READ);
    } else {
      preference.markAsRead();
    }
    
    await this.userAlertPrefRepo.save(preference);
    await this.notificationService.markNotificationAsRead(userId, alertId);
  }

  public async markAlertAsUnread(userId: string, alertId: string): Promise<void> {
    let preference = await this.userAlertPrefRepo.findByUserAndAlert(userId, alertId);
    
    if (!preference) {
      preference = new UserAlertPreference(uuidv4(), userId, alertId, UserAlertState.UNREAD);
    } else {
      preference.markAsUnread();
    }
    
    await this.userAlertPrefRepo.save(preference);
  }

  public async snoozeAlert(userId: string, alertId: string): Promise<void> {
    let preference = await this.userAlertPrefRepo.findByUserAndAlert(userId, alertId);
    
    if (!preference) {
      preference = new UserAlertPreference(uuidv4(), userId, alertId, UserAlertState.SNOOZED);
      preference.snoozeForDay();
    } else {
      preference.snoozeForDay();
    }
    
    await this.userAlertPrefRepo.save(preference);
  }

  public async processReminders(): Promise<void> {
    // Reset expired snoozes
    await this.userAlertPrefRepo.resetExpiredSnoozes();

    // Get all alerts that need reminders
    const alertsNeedingReminders = await this.alertRepo.findAlertsNeedingReminders();
    
    for (const alert of alertsNeedingReminders) {
      await this.sendRemindersForAlert(alert);
    }
  }

  private async validateTargetIds(visibilityType: VisibilityType, targetIds: string[]): Promise<void> {
    switch (visibilityType) {
      case VisibilityType.ORGANIZATION:
        // No validation needed for organization-wide alerts
        break;
      case VisibilityType.TEAM:
        for (const teamId of targetIds) {
          const team = await this.teamRepo.findById(teamId);
          if (!team) {
            throw new Error(`Team with ID ${teamId} not found`);
          }
        }
        break;
      case VisibilityType.USER:
        for (const userId of targetIds) {
          const user = await this.userRepo.findById(userId);
          if (!user) {
            throw new Error(`User with ID ${userId} not found`);
          }
        }
        break;
      default:
        throw new Error(`Invalid visibility type: ${visibilityType}`);
    }
  }

  private async initializeUserPreferences(alert: Alert): Promise<void> {
    const eligibleUsers = await this.getEligibleUsers(alert);
    
    for (const user of eligibleUsers) {
      const existingPreference = await this.userAlertPrefRepo.findByUserAndAlert(user.id, alert.id);
      if (!existingPreference) {
        const preference = new UserAlertPreference(
          uuidv4(),
          user.id,
          alert.id,
          UserAlertState.UNREAD
        );
        await this.userAlertPrefRepo.save(preference);
      }
    }
  }

  private async sendAlertToEligibleUsers(alert: Alert): Promise<void> {
    const eligibleUsers = await this.getEligibleUsers(alert);
    
    for (const user of eligibleUsers) {
      await this.notificationService.sendNotification(alert, user, alert.deliveryTypes);
    }
  }

  private async sendRemindersForAlert(alert: Alert): Promise<void> {
    const eligibleUsers = await this.getEligibleUsers(alert);
    
    for (const user of eligibleUsers) {
      await this.notificationService.sendReminder(alert, user);
    }
  }

  private async getEligibleUsers(alert: Alert): Promise<User[]> {
    switch (alert.visibilityType) {
      case VisibilityType.ORGANIZATION:
        return this.userRepo.findAll();
      
      case VisibilityType.TEAM:
        const users: User[] = [];
        for (const teamId of alert.targetIds) {
          const teamUsers = await this.userRepo.findByTeamId(teamId);
          users.push(...teamUsers);
        }
        // Remove duplicates
        const uniqueUsers = users.filter((user, index, self) => 
          index === self.findIndex(u => u.id === user.id)
        );
        return uniqueUsers;
      
      case VisibilityType.USER:
        return this.userRepo.findByIds(alert.targetIds);
      
      default:
        return [];
    }
  }
}