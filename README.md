# Alerting & Notification Platform

A comprehensive alerting and notification system built with TypeScript, Express.js, and clean OOP architecture. This system allows administrators to create and manage alerts with flexible visibility controls, while providing users with the ability to manage their notification preferences through snoozing and read/unread states.

## 🚀 Features

### Admin Features
- ✅ **Create Alerts**: Unlimited alerts with title, message, severity levels (Info, Warning, Critical)
- ✅ **Flexible Visibility**: Organization-wide, team-specific, or user-specific targeting
- ✅ **Multiple Delivery Channels**: In-App (implemented), Email & SMS (extensible architecture)
- ✅ **Reminder Management**: Configurable reminder frequency (default: every 2 hours)
- ✅ **Alert Lifecycle**: Set start/expiry times, enable/disable reminders, archive alerts
- ✅ **Analytics Dashboard**: Track alert performance, delivery rates, and user engagement

### End User Features
- ✅ **Smart Notifications**: Receive alerts based on visibility settings (org/team/user)
- ✅ **Snooze Control**: Snooze alerts for the day (resets next day if alert still active)
- ✅ **Read/Unread Management**: Mark alerts as read or unread
- ✅ **Personal Dashboard**: View active alerts, snooze history, and preferences
- ✅ **Persistent Reminders**: Reminders every 2 hours until snoozed or alert expires

### System Features
- ✅ **Automated Scheduling**: Built-in cron scheduler for reminder processing
- ✅ **Extensible Architecture**: Easy to add new delivery channels or reminder frequencies
- ✅ **Comprehensive Analytics**: System-wide metrics and per-alert/per-user analytics
- ✅ **RESTful API**: Complete API with proper error handling and validation

## 🏗️ Architecture

The system follows clean OOP principles with clear separation of concerns:

### Core Patterns Used
- **Repository Pattern**: Data access abstraction
- **Strategy Pattern**: Notification channel delivery
- **Observer Pattern**: User subscription to alerts (through preferences)
- **State Pattern**: Alert and user preference state management

### Key Components
```
src/
├── models/           # Domain models (User, Alert, Team, etc.)
├── repositories/     # Data access layer
├── services/         # Business logic layer
├── controllers/      # API request handlers
├── routes/          # Express route definitions
├── types/           # TypeScript interfaces and enums
└── utils/           # Helper utilities and validation
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Quick Start

1. **Clone and install dependencies:**
```powershell
cd "c:\afnaan\Atomic Ads"
npm install
```

2. **Build the project:**
```powershell
npm run build
```

3. **Start the server:**
```powershell
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm start
```

4. **Access the API:**
- API Documentation: http://localhost:3000/
- Health Check: http://localhost:3000/health
- System Status: http://localhost:3000/api/system/status

## 📚 API Documentation

### Authentication
All requests require the `x-user-id` header for user identification:
```
x-user-id: admin-1
```

### Alert Management

#### Create Alert (Admin Only)
```http
POST /api/alerts
Content-Type: application/json
x-user-id: admin-1

{
  "title": "System Maintenance",
  "message": "Scheduled maintenance will occur tonight from 2-4 AM",
  "severity": "warning",
  "visibilityType": "organization",
  "targetIds": [],
  "deliveryTypes": ["in-app", "email"],
  "reminderFrequencyHours": 4,
  "expiryTime": "2024-01-15T10:00:00Z"
}
```

#### Get All Alerts
```http
GET /api/alerts?severity=warning&status=active
x-user-id: admin-1
```

#### Update Alert (Admin Only)
```http
PUT /api/alerts/{alertId}
Content-Type: application/json
x-user-id: admin-1

{
  "title": "Updated Alert Title",
  "remindersEnabled": false
}
```

### User Operations

#### Get My Alerts
```http
GET /api/alerts/user/my-alerts
x-user-id: user-eng-1
```

#### Mark Alert as Read
```http
POST /api/alerts/{alertId}/read
x-user-id: user-eng-1
```

#### Snooze Alert
```http
POST /api/alerts/{alertId}/snooze
x-user-id: user-eng-1
```

### Analytics

#### System Analytics
```http
GET /api/analytics/system
x-user-id: admin-1
```

#### User Analytics
```http
GET /api/analytics/user
x-user-id: user-eng-1
```

#### Alert-Specific Analytics
```http
GET /api/analytics/alert/{alertId}
x-user-id: admin-1
```

### System Management

#### Get System Status
```http
GET /api/system/status
```

#### Manually Trigger Reminders
```http
POST /api/system/reminders/trigger
x-user-id: admin-1
```

## 🎯 Demo Data

The system comes pre-seeded with test data:

### Users
- **Admins**: 
  - `admin-1` (Alice Admin) - alice.admin@company.com
  - `admin-2` (Bob Administrator) - bob.admin@company.com

- **Teams**: 
  - **Engineering**: `user-eng-1`, `user-eng-2`, `user-eng-3`
  - **Marketing**: `user-mkt-1`, `user-mkt-2`
  - **Operations**: `user-ops-1`, `user-ops-2`

### Testing Scenarios

#### 1. Create Organization-Wide Alert
```bash
curl -X POST http://localhost:3000/api/alerts \
  -H "Content-Type: application/json" \
  -H "x-user-id: admin-1" \
  -d '{
    "title": "Company All-Hands Meeting",
    "message": "Join us for the quarterly all-hands meeting tomorrow at 3 PM",
    "severity": "info",
    "visibilityType": "organization",
    "targetIds": [],
    "deliveryTypes": ["in-app"]
  }'
```

#### 2. Create Team-Specific Alert
```bash
curl -X POST http://localhost:3000/api/alerts \
  -H "Content-Type: application/json" \
  -H "x-user-id: admin-1" \
  -d '{
    "title": "Engineering: Production Deployment",
    "message": "Production deployment scheduled for tonight. Please be available for support.",
    "severity": "warning",
    "visibilityType": "team",
    "targetIds": ["team-engineering"],
    "deliveryTypes": ["in-app", "email"]
  }'
```

#### 3. Test User Operations
```bash
# Get alerts for engineering user
curl -H "x-user-id: user-eng-1" http://localhost:3000/api/alerts/user/my-alerts

# Snooze an alert
curl -X POST http://localhost:3000/api/alerts/{alertId}/snooze \
  -H "x-user-id: user-eng-1"

# Mark alert as read
curl -X POST http://localhost:3000/api/alerts/{alertId}/read \
  -H "x-user-id: user-eng-1"
```

## 🔄 Reminder System

The system automatically processes reminders every 2 hours:

- **Automatic Scheduling**: Built-in cron job runs at even hours (00:00, 02:00, 04:00, etc.)
- **Smart Logic**: Only sends reminders if enough time has passed since last reminder
- **Respect Preferences**: Skips users who have snoozed or read the alert
- **Manual Trigger**: Admin can manually trigger reminder processing

### Reminder Logic Flow
1. Reset any expired snoozes (start of new day)
2. Find all active alerts with reminders enabled
3. For each alert, find eligible users (not snoozed, not read)
4. Check if enough time has passed since last reminder
5. Send reminder notifications through configured channels

## 📊 Analytics Features

### System-Wide Metrics
- Total alerts created
- Total alerts delivered vs read
- Snooze counts per alert  
- Breakdown by severity (Info/Warning/Critical)
- Average read time

### Per-Alert Analytics
- Delivery success rate
- Read rate percentage
- Snooze statistics
- User engagement metrics

### Per-User Analytics
- Personal alert statistics
- Reading patterns
- Snooze behavior analysis

## 🚀 Extensibility

### Adding New Notification Channels
1. Implement `INotificationChannel` interface:
```typescript
class SlackNotificationChannel extends BaseNotificationChannel {
  public readonly type = DeliveryType.SLACK;
  
  public async deliver(alert: Alert, user: User): Promise<boolean> {
    // Implement Slack delivery logic
  }
}
```

2. Register in `NotificationService`:
```typescript
this.channels.set(DeliveryType.SLACK, new SlackNotificationChannel());
```

### Adding New Reminder Frequencies
The system supports configurable reminder frequencies through the `reminderFrequencyHours` field in alerts.

### Adding New Visibility Types
1. Add to `VisibilityType` enum
2. Implement logic in `AlertService.getEligibleUsers()`
3. Update validation schemas

## 🧪 Development

### Available Scripts
```powershell
npm run dev        # Start development server with auto-reload
npm run build      # Compile TypeScript to JavaScript
npm start          # Start production server
npm test           # Run tests (when implemented)
npm run lint       # Run ESLint
npm run format     # Format code with Prettier
```

### Code Structure
- **Models**: Pure domain objects with business logic
- **Repositories**: Data access with in-memory storage (easily replaceable with database)
- **Services**: Business logic and orchestration
- **Controllers**: HTTP request/response handling
- **Routes**: Express route definitions

### Design Principles
- **Single Responsibility**: Each class has one reason to change
- **Open/Closed**: Open for extension, closed for modification
- **Dependency Inversion**: Depend on abstractions, not concretions
- **Clean Architecture**: Clear separation between layers

## 🚦 Production Considerations

### Database Integration
Currently uses in-memory storage. For production, replace repositories with database implementations:
- PostgreSQL for relational data
- MongoDB for document storage
- Redis for caching and sessions

### Security Enhancements
- JWT-based authentication
- Role-based access control (RBAC)
- Rate limiting
- Input sanitization
- HTTPS enforcement

### Monitoring & Observability
- Structured logging with Winston
- Application metrics with Prometheus
- Health check endpoints
- Error tracking with Sentry

### Scalability
- Message queues for notification delivery
- Horizontal scaling with load balancers
- Database connection pooling
- Caching strategies

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -am 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🎉 Quick Test

After starting the server, you can quickly test the system:

1. **Check system status:**
```
GET http://localhost:3000/api/system/status
```

2. **Create a test alert:**
```bash
curl -X POST http://localhost:3000/api/alerts \
  -H "Content-Type: application/json" \
  -H "x-user-id: admin-1" \
  -d '{
    "title": "Test Alert",
    "message": "This is a test alert to verify the system works",
    "severity": "info",
    "visibilityType": "organization",
    "targetIds": []
  }'
```

3. **View system analytics:**
```
GET http://localhost:3000/api/analytics/system
```

The system should be fully functional with persistent reminders, user preference management, and comprehensive analytics! 🎊