
# Quick API Test Script - Run this to test all endpoints
Write-Host "🚀 Testing Alerting Platform API" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green

$baseUrl = "http://localhost:3000"
$adminId = "admin-1"
$userId = "user-eng-1"

# Test 1: Health Check
Write-Host "`n1️⃣ Health Check" -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/health"
    Write-Host "✅ Status: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: System Status  
Write-Host "`n2️⃣ System Status" -ForegroundColor Yellow
try {
    $status = Invoke-RestMethod -Uri "$baseUrl/api/system/status"
    Write-Host "✅ Scheduler Running: $($status.scheduler.isRunning)" -ForegroundColor Green
    Write-Host "✅ Channels: $($status.notifications.availableChannels -join ', ')" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Create Organization Alert
Write-Host "`n3️⃣ Create Organization Alert" -ForegroundColor Yellow
try {
    $headers = @{"x-user-id" = $adminId; "Content-Type" = "application/json"}
    $orgAlert = @{
        title = "🏢 Company Meeting"
        message = "All-hands meeting scheduled for tomorrow"
        severity = "info"
        visibilityType = "organization"
        targetIds = @()
        deliveryTypes = @("in-app")
    } | ConvertTo-Json

    $alert1 = Invoke-RestMethod -Uri "$baseUrl/api/alerts" -Method Post -Body $orgAlert -Headers $headers
    Write-Host "✅ Created Alert ID: $($alert1.id)" -ForegroundColor Green
    $Global:orgAlertId = $alert1.id
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Create Team Alert
Write-Host "`n4️⃣ Create Team Alert" -ForegroundColor Yellow
try {
    $teamAlert = @{
        title = "⚠️ Engineering: Code Review"
        message = "Please review the PR before deployment"
        severity = "warning"
        visibilityType = "team"
        targetIds = @("team-engineering")
        deliveryTypes = @("in-app")
    } | ConvertTo-Json

    $alert2 = Invoke-RestMethod -Uri "$baseUrl/api/alerts" -Method Post -Body $teamAlert -Headers $headers
    Write-Host "✅ Created Team Alert ID: $($alert2.id)" -ForegroundColor Green
    $Global:teamAlertId = $alert2.id
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Get All Alerts (Admin)
Write-Host "`n5️⃣ Get All Alerts (Admin View)" -ForegroundColor Yellow
try {
    $allAlerts = Invoke-RestMethod -Uri "$baseUrl/api/alerts" -Headers @{"x-user-id" = $adminId}
    Write-Host "✅ Total Alerts: $($allAlerts.Count)" -ForegroundColor Green
    foreach ($alert in $allAlerts) {
        Write-Host "   - $($alert.title) [$($alert.severity)]" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Get User Alerts
Write-Host "`n6️⃣ Get User Alerts" -ForegroundColor Yellow
try {
    $userAlerts = Invoke-RestMethod -Uri "$baseUrl/api/alerts/user/my-alerts" -Headers @{"x-user-id" = $userId}
    Write-Host "✅ Engineer has $($userAlerts.Count) alerts:" -ForegroundColor Green
    foreach ($alert in $userAlerts) {
        Write-Host "   - $($alert.title) [$($alert.severity)]" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 7: Mark Alert as Read
if ($Global:orgAlertId) {
    Write-Host "`n7️⃣ Mark Alert as Read" -ForegroundColor Yellow
    try {
        Invoke-RestMethod -Uri "$baseUrl/api/alerts/$($Global:orgAlertId)/read" -Method Post -Headers @{"x-user-id" = $userId}
        Write-Host "✅ Alert marked as read" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test 8: Snooze Alert
if ($Global:teamAlertId) {
    Write-Host "`n8️⃣ Snooze Alert" -ForegroundColor Yellow
    try {
        Invoke-RestMethod -Uri "$baseUrl/api/alerts/$($Global:teamAlertId)/snooze" -Method Post -Headers @{"x-user-id" = $userId}
        Write-Host "✅ Alert snoozed" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test 9: Get User Preferences
Write-Host "`n9️⃣ Get User Preferences" -ForegroundColor Yellow
try {
    $prefs = Invoke-RestMethod -Uri "$baseUrl/api/alerts/user/preferences" -Headers @{"x-user-id" = $userId}
    Write-Host "✅ User has $($prefs.Count) preferences:" -ForegroundColor Green
    foreach ($pref in $prefs) {
        Write-Host "   - Alert: $($pref.alertId) | State: $($pref.state)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 10: System Analytics
Write-Host "`n🔟 System Analytics" -ForegroundColor Yellow
try {
    $analytics = Invoke-RestMethod -Uri "$baseUrl/api/analytics/system" -Headers @{"x-user-id" = $adminId}
    Write-Host "✅ System Analytics:" -ForegroundColor Green
    Write-Host "   - Total Created: $($analytics.totalAlertsCreated)" -ForegroundColor Cyan
    Write-Host "   - Total Delivered: $($analytics.totalAlertsDelivered)" -ForegroundColor Cyan
    Write-Host "   - Total Read: $($analytics.totalAlertsRead)" -ForegroundColor Cyan
    Write-Host "   - Info: $($analytics.alertsBySeverity.info) | Warning: $($analytics.alertsBySeverity.warning) | Critical: $($analytics.alertsBySeverity.critical)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 11: User Analytics
Write-Host "`n1️⃣1️⃣ User Analytics" -ForegroundColor Yellow
try {
    $userAnalytics = Invoke-RestMethod -Uri "$baseUrl/api/analytics/user" -Headers @{"x-user-id" = $userId}
    Write-Host "✅ User Analytics:" -ForegroundColor Green
    Write-Host "   - Alerts Received: $($userAnalytics.totalAlertsReceived)" -ForegroundColor Cyan
    Write-Host "   - Read: $($userAnalytics.alertsRead) | Snoozed: $($userAnalytics.alertsSnoozed) | Unread: $($userAnalytics.unreadAlerts)" -ForegroundColor Cyan
    Write-Host "   - Read Rate: $($userAnalytics.readRate)%" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 12: Trigger Reminders
Write-Host "`n1️⃣2️⃣ Trigger Reminders" -ForegroundColor Yellow
try {
    $reminder = Invoke-RestMethod -Uri "$baseUrl/api/system/reminders/trigger" -Method Post -Headers @{"x-user-id" = $adminId}
    Write-Host "✅ $($reminder.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 All Tests Complete!" -ForegroundColor Green
Write-Host "=========================" -ForegroundColor Green

# Summary of available endpoints
Write-Host "`n📋 Available Endpoints Summary:" -ForegroundColor Blue
Write-Host "Health: GET /health" -ForegroundColor White
Write-Host "System: GET /api/system/status" -ForegroundColor White
Write-Host "Alerts: POST /api/alerts (admin)" -ForegroundColor White
Write-Host "Alerts: GET /api/alerts (admin)" -ForegroundColor White
Write-Host "Alerts: GET /api/alerts/user/my-alerts (user)" -ForegroundColor White
Write-Host "Alerts: POST /api/alerts/{id}/read (user)" -ForegroundColor White
Write-Host "Alerts: POST /api/alerts/{id}/snooze (user)" -ForegroundColor White
Write-Host "Analytics: GET /api/analytics/system (admin)" -ForegroundColor White
Write-Host "Analytics: GET /api/analytics/user (user)" -ForegroundColor White
Write-Host "System: POST /api/system/reminders/trigger (admin)" -ForegroundColor White