import { IAnalytics } from '../types/interfaces';
import { Severity, UserAlertState, NotificationStatus } from '../types/enums';
import { AlertRepository } from '../repositories/AlertRepository';
import { UserAlertPreferenceRepository } from '../repositories/UserAlertPreferenceRepository';
import { NotificationDeliveryRepository } from '../repositories/NotificationDeliveryRepository';

export class AnalyticsService {
  constructor(
    private alertRepo: AlertRepository,
    private userAlertPrefRepo: UserAlertPreferenceRepository,
    private notificationDeliveryRepo: NotificationDeliveryRepository
  ) {}

  public async getSystemAnalytics(): Promise<IAnalytics> {
    const [
      totalAlertsCreated,
      deliveryStats,
      severityBreakdown,
      snoozedCount,
      averageReadTime
    ] = await Promise.all([
      this.getTotalAlertsCreated(),
      this.getDeliveryStats(),
      this.getAlertsBySeverity(),
      this.getSnoozedCount(),
      this.getAverageReadTime()
    ]);

    return {
      totalAlertsCreated,
      totalAlertsDelivered: deliveryStats.delivered,
      totalAlertsRead: deliveryStats.read,
      alertsBySeverity: severityBreakdown,
      alertsSnoozedCount: snoozedCount,
      averageReadTime
    };
  }

  public async getAlertAnalytics(alertId: string): Promise<{
    totalDeliveries: number;
    deliveredCount: number;
    readCount: number;
    snoozedCount: number;
    readRate: number;
    averageReadTime: number;
  }> {
    const [deliveries, preferences] = await Promise.all([
      this.notificationDeliveryRepo.findByAlertId(alertId),
      this.userAlertPrefRepo.findByAlertId(alertId)
    ]);

    const deliveredCount = deliveries.filter(d => d.isDelivered()).length;
    const readCount = preferences.filter(p => p.isRead()).length;
    const snoozedCount = preferences.filter(p => p.isSnoozed()).length;
    
    const readRate = deliveredCount > 0 ? (readCount / deliveredCount) * 100 : 0;
    
    // Calculate average read time for this alert
    const readDeliveries = deliveries.filter(d => d.isRead() && d.getReadTime() !== null);
    const totalReadTime = readDeliveries.reduce((sum, d) => sum + (d.getReadTime() || 0), 0);
    const averageReadTime = readDeliveries.length > 0 ? totalReadTime / readDeliveries.length / (1000 * 60) : 0;

    return {
      totalDeliveries: deliveries.length,
      deliveredCount,
      readCount,
      snoozedCount,
      readRate: Math.round(readRate * 100) / 100,
      averageReadTime: Math.round(averageReadTime * 100) / 100
    };
  }

  public async getUserAnalytics(userId: string): Promise<{
    totalAlertsReceived: number;
    alertsRead: number;
    alertsSnoozed: number;
    unreadAlerts: number;
    readRate: number;
    averageReadTime: number;
  }> {
    const [deliveries, preferences] = await Promise.all([
      this.notificationDeliveryRepo.findByUserId(userId),
      this.userAlertPrefRepo.findByUserId(userId)
    ]);

    const alertsRead = preferences.filter(p => p.isRead()).length;
    const alertsSnoozed = preferences.filter(p => p.isSnoozed()).length;
    const unreadAlerts = preferences.filter(p => p.state === UserAlertState.UNREAD).length;
    
    const readRate = preferences.length > 0 ? (alertsRead / preferences.length) * 100 : 0;
    
    // Calculate average read time for this user
    const readDeliveries = deliveries.filter(d => d.isRead() && d.getReadTime() !== null);
    const totalReadTime = readDeliveries.reduce((sum, d) => sum + (d.getReadTime() || 0), 0);
    const averageReadTime = readDeliveries.length > 0 ? totalReadTime / readDeliveries.length / (1000 * 60) : 0;

    return {
      totalAlertsReceived: preferences.length,
      alertsRead,
      alertsSnoozed,
      unreadAlerts,
      readRate: Math.round(readRate * 100) / 100,
      averageReadTime: Math.round(averageReadTime * 100) / 100
    };
  }

  public async getDeliveryChannelAnalytics(): Promise<{
    channelStats: Record<string, {
      total: number;
      delivered: number;
      failed: number;
      successRate: number;
    }>;
  }> {
    const deliveryStats = await this.notificationDeliveryRepo.getDeliveryStats();
    const channelStats: Record<string, any> = {};

    for (const [channel, total] of Object.entries(deliveryStats.byType)) {
      const channelDeliveries = await this.notificationDeliveryRepo.findByDeliveryType(channel as any);
      const delivered = channelDeliveries.filter(d => d.isDelivered()).length;
      const failed = channelDeliveries.filter(d => d.isFailed()).length;
      const successRate = total > 0 ? (delivered / total) * 100 : 0;

      channelStats[channel] = {
        total,
        delivered,
        failed,
        successRate: Math.round(successRate * 100) / 100
      };
    }

    return { channelStats };
  }

  private async getTotalAlertsCreated(): Promise<number> {
    return this.alertRepo.count();
  }

  private async getDeliveryStats(): Promise<{
    delivered: number;
    read: number;
  }> {
    const stats = await this.notificationDeliveryRepo.getDeliveryStats();
    return {
      delivered: stats.delivered,
      read: stats.read
    };
  }

  private async getAlertsBySeverity(): Promise<Record<Severity, number>> {
    const allAlerts = await this.alertRepo.findAll();
    const breakdown: Record<Severity, number> = {
      [Severity.INFO]: 0,
      [Severity.WARNING]: 0,
      [Severity.CRITICAL]: 0
    };

    for (const alert of allAlerts) {
      breakdown[alert.severity]++;
    }

    return breakdown;
  }

  private async getSnoozedCount(): Promise<number> {
    const snoozedPrefs = await this.userAlertPrefRepo.findSnoozedPreferences();
    return snoozedPrefs.length;
  }

  private async getAverageReadTime(): Promise<number> {
    const allDeliveries = await this.notificationDeliveryRepo.findAll();
    const readDeliveries = allDeliveries.filter(d => d.isRead() && d.getReadTime() !== null);
    
    if (readDeliveries.length === 0) return 0;
    
    const totalReadTime = readDeliveries.reduce((sum, d) => sum + (d.getReadTime() || 0), 0);
    const averageReadTimeMs = totalReadTime / readDeliveries.length;
    
    // Convert to minutes
    return Math.round((averageReadTimeMs / (1000 * 60)) * 100) / 100;
  }
}