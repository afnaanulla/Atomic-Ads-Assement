# Simple API Test Script
$baseUrl = "http://localhost:3000"

Write-Host "🧪 Testing Alerting Platform API" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green

# Test Health Endpoint
try {
    Write-Host "`n1. Testing Health Endpoint..." -ForegroundColor Yellow
    $health = Invoke-RestMethod -Uri "$baseUrl/health" -Method Get
    Write-Host "✅ Health Status: $($health.status)" -ForegroundColor Green
    Write-Host "   Timestamp: $($health.timestamp)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Health check failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test Users Endpoint
try {
    Write-Host "`n2. Testing Users Endpoint..." -ForegroundColor Yellow
    $users = Invoke-RestMethod -Uri "$baseUrl/api/users" -Method Get
    Write-Host "✅ Found $($users.Count) users" -ForegroundColor Green
    $users[0..2] | ForEach-Object { 
        Write-Host "   - $($_.name) ($($_.email)) $(if($_.isAdmin){'[ADMIN]'}else{'[USER]'})" -ForegroundColor Cyan 
    }
} catch {
    Write-Host "❌ Users test failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test Teams Endpoint
try {
    Write-Host "`n3. Testing Teams Endpoint..." -ForegroundColor Yellow
    $teams = Invoke-RestMethod -Uri "$baseUrl/api/teams" -Method Get
    Write-Host "✅ Found $($teams.Count) teams" -ForegroundColor Green
    $teams | ForEach-Object { 
        Write-Host "   - $($_.name): $($_.memberIds.Count) members" -ForegroundColor Cyan 
    }
} catch {
    Write-Host "❌ Teams test failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 API Testing Complete!" -ForegroundColor Green