import { BaseRepository } from './BaseRepository';
import { UserAlertPreference } from '../models/UserAlertPreference';
import { UserAlertState } from '../types/enums';

export class UserAlertPreferenceRepository extends BaseRepository<UserAlertPreference> {
  public async findByUserId(userId: string): Promise<UserAlertPreference[]> {
    return this.filterItems(pref => pref.userId === userId);
  }

  public async findByAlertId(alertId: string): Promise<UserAlertPreference[]> {
    return this.filterItems(pref => pref.alertId === alertId);
  }

  public async findByUserAndAlert(userId: string, alertId: string): Promise<UserAlertPreference | null> {
    const prefs = this.filterItems(pref => 
      pref.userId === userId && pref.alertId === alertId
    );
    return prefs[0] || null;
  }

  public async findByState(state: UserAlertState): Promise<UserAlertPreference[]> {
    return this.filterItems(pref => pref.state === state);
  }

  public async findSnoozedPreferences(): Promise<UserAlertPreference[]> {
    return this.filterItems(pref => pref.isSnoozed());
  }

  public async findReadPreferences(): Promise<UserAlertPreference[]> {
    return this.filterItems(pref => pref.isRead());
  }

  public async findUnreadPreferencesForUser(userId: string): Promise<UserAlertPreference[]> {
    return this.filterItems(pref => 
      pref.userId === userId && 
      pref.state === UserAlertState.UNREAD
    );
  }

  public async findPreferencesCanReceiveReminder(): Promise<UserAlertPreference[]> {
    return this.filterItems(pref => pref.canReceiveReminder());
  }

  public async resetExpiredSnoozes(): Promise<void> {
    const snoozedPrefs = await this.findSnoozedPreferences();
    snoozedPrefs.forEach(pref => pref.resetSnooze());
  }
}