import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createAlertRoutes } from './routes/alertRoutes';
import { createAnalyticsRoutes } from './routes/analyticsRoutes';
import { createSystemRoutes } from './routes/systemRoutes';
import { AlertController } from './controllers/AlertController';
import { AnalyticsController } from './controllers/AnalyticsController';
import { SystemController } from './controllers/SystemController';
import { AlertService } from './services/AlertService';
import { NotificationService } from './services/NotificationService';
import { AnalyticsService } from './services/AnalyticsService';
import { ReminderScheduler } from './services/ReminderScheduler';
import { UserRepository } from './repositories/UserRepository';
import { TeamRepository } from './repositories/TeamRepository';
import { AlertRepository } from './repositories/AlertRepository';
import { UserAlertPreferenceRepository } from './repositories/UserAlertPreferenceRepository';
import { NotificationDeliveryRepository } from './repositories/NotificationDeliveryRepository';
import { seedData } from './utils/seedData';

export class AlertingPlatformApp {
  private app: express.Application;
  private reminderScheduler: ReminderScheduler;
  
  // Repositories
  private userRepo: UserRepository;
  private teamRepo: TeamRepository;
  private alertRepo: AlertRepository;
  private userAlertPrefRepo: UserAlertPreferenceRepository;
  private notificationDeliveryRepo: NotificationDeliveryRepository;
  
  // Services
  private notificationService: NotificationService;
  private alertService: AlertService;
  private analyticsService: AnalyticsService;
  
  // Controllers
  private alertController: AlertController;
  private analyticsController: AnalyticsController;
  private systemController: SystemController;

  constructor() {
    this.app = express();
    this.initializeRepositories();
    this.initializeServices();
    this.initializeControllers();
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeRepositories(): void {
    this.userRepo = new UserRepository();
    this.teamRepo = new TeamRepository();
    this.alertRepo = new AlertRepository();
    this.userAlertPrefRepo = new UserAlertPreferenceRepository();
    this.notificationDeliveryRepo = new NotificationDeliveryRepository();
  }

  private initializeServices(): void {
    this.notificationService = new NotificationService(
      this.notificationDeliveryRepo,
      this.userAlertPrefRepo
    );
    
    this.alertService = new AlertService(
      this.alertRepo,
      this.userRepo,
      this.teamRepo,
      this.userAlertPrefRepo,
      this.notificationService
    );
    
    this.analyticsService = new AnalyticsService(
      this.alertRepo,
      this.userAlertPrefRepo,
      this.notificationDeliveryRepo
    );
    
    this.reminderScheduler = new ReminderScheduler(this.alertService);
  }

  private initializeControllers(): void {
    this.alertController = new AlertController(this.alertService);
    this.analyticsController = new AnalyticsController(this.analyticsService);
    this.systemController = new SystemController(
      this.reminderScheduler,
      this.notificationService
    );
  }

  private initializeMiddleware(): void {
    this.app.use(helmet());
    this.app.use(cors());
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));
    
    // Request logging middleware
    this.app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
      next();
    });
  }

  private initializeRoutes(): void {
    this.app.use('/api/alerts', createAlertRoutes(this.alertController));
    this.app.use('/api/analytics', createAnalyticsRoutes(this.analyticsController));
    this.app.use('/api/system', createSystemRoutes(this.systemController));
    
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      });
    });
    
    // Root endpoint with API documentation
    this.app.get('/', (req, res) => {
      res.json({
        name: 'Alerting & Notification Platform',
        version: '1.0.0',
        endpoints: {
          alerts: {
            'POST /api/alerts': 'Create a new alert (admin only)',
            'GET /api/alerts': 'Get all alerts with optional filters',
            'GET /api/alerts/:id': 'Get alert by ID',
            'PUT /api/alerts/:id': 'Update alert (admin only)',
            'GET /api/alerts/user/my-alerts': 'Get alerts for current user',
            'GET /api/alerts/user/preferences': 'Get user alert preferences',
            'POST /api/alerts/:id/read': 'Mark alert as read',
            'POST /api/alerts/:id/unread': 'Mark alert as unread',
            'POST /api/alerts/:id/snooze': 'Snooze alert for the day'
          },
          analytics: {
            'GET /api/analytics/system': 'Get system-wide analytics',
            'GET /api/analytics/alert/:alertId': 'Get analytics for specific alert',
            'GET /api/analytics/user': 'Get analytics for current user',
            'GET /api/analytics/delivery-channels': 'Get delivery channel analytics'
          },
          system: {
            'GET /api/system/status': 'Get system status',
            'POST /api/system/scheduler/start': 'Start reminder scheduler',
            'POST /api/system/scheduler/stop': 'Stop reminder scheduler',
            'POST /api/system/reminders/trigger': 'Manually trigger reminders'
          },
          health: 'GET /health'
        },
        headers: {
          'x-user-id': 'Required for user-specific operations'
        }
      });
    });
  }

  private initializeErrorHandling(): void {
    // 404 handler
    this.app.use('*', (req, res) => {
      res.status(404).json({
        error: 'Route not found',
        path: req.originalUrl,
        method: req.method
      });
    });
    
    // Global error handler
    this.app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
      console.error('Unhandled error:', err);
      res.status(500).json({
        error: 'Internal server error',
        message: err.message
      });
    });
  }

  public async initialize(): Promise<void> {
    try {
      // Seed initial data
      await seedData(this.userRepo, this.teamRepo);
      console.log('✅ Initial data seeded successfully');
      
      // Start the reminder scheduler
      this.reminderScheduler.start();
      console.log('✅ Reminder scheduler started');
      
    } catch (error) {
      console.error('❌ Failed to initialize application:', error);
      throw error;
    }
  }

  public start(port: number = 3000): void {
    this.app.listen(port, () => {
      console.log(`🚀 Alerting Platform API is running on port ${port}`);
      console.log(`📖 API Documentation available at http://localhost:${port}/`);
      console.log(`💗 Health check available at http://localhost:${port}/health`);
    });
  }

  public getApp(): express.Application {
    return this.app;
  }

  public async shutdown(): Promise<void> {
    console.log('🛑 Shutting down application...');
    this.reminderScheduler.stop();
    console.log('✅ Application shutdown complete');
  }
}