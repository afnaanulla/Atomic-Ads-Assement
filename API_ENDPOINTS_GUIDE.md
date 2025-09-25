# 🚀 Complete API Endpoints Testing Guide

This document provides all available endpoints for the Alerting & Notification Platform with examples for testing.

## 🔧 Prerequisites
Make sure the server is running on port 3000:
```powershell
cd "c:\afnaan\Atomic Ads"
npm run dev
```

## 📍 All Available Endpoints

### 1. Health & System Endpoints

#### Health Check
```http
GET http://localhost:3000/health
```
**Test with PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/health"
```

#### System Status
```http
GET http://localhost:3000/api/system/status
```
**Test with PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/system/status"
```

#### API Documentation (Root)
```http
GET http://localhost:3000/
```
**Test with PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/"
```

### 2. Alert Management Endpoints (Admin)

#### Create Alert
```http
POST http://localhost:3000/api/alerts
Headers: x-user-id: admin-1
Content-Type: application/json
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "admin-1"; "Content-Type" = "application/json"}
$body = @{
    title = "🚨 System Alert"
    message = "This is a test alert from the API"
    severity = "warning"
    visibilityType = "organization"
    targetIds = @()
    deliveryTypes = @("in-app")
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/alerts" -Method Post -Body $body -Headers $headers
```

#### Get All Alerts
```http
GET http://localhost:3000/api/alerts
Headers: x-user-id: admin-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "admin-1"}
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts" -Headers $headers
```

#### Get Alert by ID
```http
GET http://localhost:3000/api/alerts/{alertId}
Headers: x-user-id: admin-1
```
**Test with PowerShell (replace {alertId} with actual ID):**
```powershell
$headers = @{"x-user-id" = "admin-1"}
$alertId = "your-alert-id-here"
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/$alertId" -Headers $headers
```

#### Update Alert
```http
PUT http://localhost:3000/api/alerts/{alertId}
Headers: x-user-id: admin-1
Content-Type: application/json
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "admin-1"; "Content-Type" = "application/json"}
$alertId = "your-alert-id-here"
$body = @{
    title = "📝 Updated Alert Title"
    remindersEnabled = $false
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/$alertId" -Method Put -Body $body -Headers $headers
```

### 3. User Alert Endpoints

#### Get My Alerts
```http
GET http://localhost:3000/api/alerts/user/my-alerts
Headers: x-user-id: user-eng-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "user-eng-1"}
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/user/my-alerts" -Headers $headers
```

#### Get User Alert Preferences
```http
GET http://localhost:3000/api/alerts/user/preferences
Headers: x-user-id: user-eng-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "user-eng-1"}
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/user/preferences" -Headers $headers
```

#### Mark Alert as Read
```http
POST http://localhost:3000/api/alerts/{alertId}/read
Headers: x-user-id: user-eng-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "user-eng-1"}
$alertId = "your-alert-id-here"
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/$alertId/read" -Method Post -Headers $headers
```

#### Mark Alert as Unread
```http
POST http://localhost:3000/api/alerts/{alertId}/unread
Headers: x-user-id: user-eng-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "user-eng-1"}
$alertId = "your-alert-id-here"
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/$alertId/unread" -Method Post -Headers $headers
```

#### Snooze Alert
```http
POST http://localhost:3000/api/alerts/{alertId}/snooze
Headers: x-user-id: user-eng-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "user-eng-1"}
$alertId = "your-alert-id-here"
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/$alertId/snooze" -Method Post -Headers $headers
```

### 4. Analytics Endpoints

#### System Analytics
```http
GET http://localhost:3000/api/analytics/system
Headers: x-user-id: admin-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "admin-1"}
Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/system" -Headers $headers
```

#### User Analytics
```http
GET http://localhost:3000/api/analytics/user
Headers: x-user-id: user-eng-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "user-eng-1"}
Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/user" -Headers $headers
```

#### Alert-Specific Analytics
```http
GET http://localhost:3000/api/analytics/alert/{alertId}
Headers: x-user-id: admin-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "admin-1"}
$alertId = "your-alert-id-here"
Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/alert/$alertId" -Headers $headers
```

#### Delivery Channel Analytics
```http
GET http://localhost:3000/api/analytics/delivery-channels
Headers: x-user-id: admin-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "admin-1"}
Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/delivery-channels" -Headers $headers
```

### 5. System Management Endpoints

#### Start Scheduler
```http
POST http://localhost:3000/api/system/scheduler/start
Headers: x-user-id: admin-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "admin-1"}
Invoke-RestMethod -Uri "http://localhost:3000/api/system/scheduler/start" -Method Post -Headers $headers
```

#### Stop Scheduler
```http
POST http://localhost:3000/api/system/scheduler/stop
Headers: x-user-id: admin-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "admin-1"}
Invoke-RestMethod -Uri "http://localhost:3000/api/system/scheduler/stop" -Method Post -Headers $headers
```

#### Manually Trigger Reminders
```http
POST http://localhost:3000/api/system/reminders/trigger
Headers: x-user-id: admin-1
```
**Test with PowerShell:**
```powershell
$headers = @{"x-user-id" = "admin-1"}
Invoke-RestMethod -Uri "http://localhost:3000/api/system/reminders/trigger" -Method Post -Headers $headers
```

## 🧪 Complete Test Flow

Here's a complete test flow that demonstrates all functionality:

### Step 1: Check System Health
```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:3000/health"

# System status
Invoke-RestMethod -Uri "http://localhost:3000/api/system/status"
```

### Step 2: Create Different Types of Alerts
```powershell
# Organization-wide alert
$headers = @{"x-user-id" = "admin-1"; "Content-Type" = "application/json"}
$orgAlert = @{
    title = "🏢 Company All-Hands Meeting"
    message = "Join us for the quarterly all-hands meeting tomorrow at 3 PM"
    severity = "info"
    visibilityType = "organization"
    targetIds = @()
    deliveryTypes = @("in-app")
} | ConvertTo-Json

$createdOrgAlert = Invoke-RestMethod -Uri "http://localhost:3000/api/alerts" -Method Post -Body $orgAlert -Headers $headers
Write-Host "Created Organization Alert ID: $($createdOrgAlert.id)"

# Team-specific alert
$teamAlert = @{
    title = "⚠️ Engineering: Production Deployment"
    message = "Production deployment scheduled for tonight. Please be available for support."
    severity = "warning"
    visibilityType = "team"
    targetIds = @("team-engineering")
    deliveryTypes = @("in-app", "email")
} | ConvertTo-Json

$createdTeamAlert = Invoke-RestMethod -Uri "http://localhost:3000/api/alerts" -Method Post -Body $teamAlert -Headers $headers
Write-Host "Created Team Alert ID: $($createdTeamAlert.id)"

# User-specific alert
$userAlert = @{
    title = "📋 Personal Reminder"
    message = "Don't forget to submit your timesheet by Friday"
    severity = "info"
    visibilityType = "user"
    targetIds = @("user-eng-1")
    deliveryTypes = @("in-app")
} | ConvertTo-Json

$createdUserAlert = Invoke-RestMethod -Uri "http://localhost:3000/api/alerts" -Method Post -Body $userAlert -Headers $headers
Write-Host "Created User Alert ID: $($createdUserAlert.id)"
```

### Step 3: Test User Operations
```powershell
# Get alerts for engineering user
$userHeaders = @{"x-user-id" = "user-eng-1"}
$userAlerts = Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/user/my-alerts" -Headers $userHeaders
Write-Host "Engineering user has $($userAlerts.Count) alerts"

# Mark organization alert as read
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/$($createdOrgAlert.id)/read" -Method Post -Headers $userHeaders
Write-Host "Marked organization alert as read"

# Snooze team alert
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/$($createdTeamAlert.id)/snooze" -Method Post -Headers $userHeaders
Write-Host "Snoozed team alert"

# Get user preferences
$preferences = Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/user/preferences" -Headers $userHeaders
Write-Host "User has preferences for $($preferences.Count) alerts"
```

### Step 4: View Analytics
```powershell
# System analytics
$systemAnalytics = Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/system" -Headers $headers
Write-Host "System Analytics:"
Write-Host "  - Total Alerts: $($systemAnalytics.totalAlertsCreated)"
Write-Host "  - Total Delivered: $($systemAnalytics.totalAlertsDelivered)"
Write-Host "  - Total Read: $($systemAnalytics.totalAlertsRead)"

# User analytics
$userAnalytics = Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/user" -Headers $userHeaders
Write-Host "User Analytics:"
Write-Host "  - Alerts Received: $($userAnalytics.totalAlertsReceived)"
Write-Host "  - Alerts Read: $($userAnalytics.alertsRead)"
Write-Host "  - Alerts Snoozed: $($userAnalytics.alertsSnoozed)"

# Alert-specific analytics
$alertAnalytics = Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/alert/$($createdTeamAlert.id)" -Headers $headers
Write-Host "Team Alert Analytics:"
Write-Host "  - Total Deliveries: $($alertAnalytics.totalDeliveries)"
Write-Host "  - Read Rate: $($alertAnalytics.readRate)%"
```

### Step 5: Test Reminder System
```powershell
# Trigger reminders manually
$reminderResult = Invoke-RestMethod -Uri "http://localhost:3000/api/system/reminders/trigger" -Method Post -Headers $headers
Write-Host "Reminder Result: $($reminderResult.message)"
```

## 🔍 Available User IDs for Testing

### Admin Users:
- `admin-1` (Alice Admin)
- `admin-2` (Bob Administrator)

### Regular Users:
- **Engineering Team**: `user-eng-1`, `user-eng-2`, `user-eng-3`
- **Marketing Team**: `user-mkt-1`, `user-mkt-2`
- **Operations Team**: `user-ops-1`, `user-ops-2`
- **No Team**: `user-freelance-1`, `user-contractor-1`

### Team IDs:
- `team-engineering`
- `team-marketing` 
- `team-operations`

## 🎯 Query Parameters

### For GET /api/alerts:
- `severity` - Filter by severity (info, warning, critical)
- `status` - Filter by status (active, expired, archived)
- `visibilityType` - Filter by visibility (organization, team, user)

**Example:**
```powershell
$headers = @{"x-user-id" = "admin-1"}
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts?severity=warning&status=active" -Headers $headers
```

## 🚨 Error Responses

All endpoints return structured error responses:
```json
{
  "error": "Error message",
  "details": "Additional error details"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized (missing x-user-id)
- `404` - Not Found
- `500` - Internal Server Error

Start testing with the health check endpoint first, then work your way through the complete test flow!