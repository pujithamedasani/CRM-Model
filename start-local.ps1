# CRM Local Dev Startup Script
# Run from: e:\Projects\CRM_1
# Usage: .\start-local.ps1

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  CRM Local Dev Startup" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

$root = $PSScriptRoot

# Kill any leftover node processes on CRM ports
Write-Host "`n[1/5] Clearing ports 3001-3010 and 8080..." -ForegroundColor Yellow
$crmPorts = @(3001,3002,3003,3004,3005,3006,3007,3008,3009,3010,8080)
foreach ($port in $crmPorts) {
    $procIds = (netstat -ano | findstr ":$port " | Where-Object { $_ -match 'LISTENING' }) -replace '.*\s+(\d+)$','$1'
    foreach ($procId in $procIds) {
        if ($procId -match '^\d+$') {
            taskkill /f /pid $procId 2>$null | Out-Null
        }
    }
}
Start-Sleep -Seconds 1

# Start API Gateway
Write-Host "`n[2/12] Starting API Gateway (port 8080)..." -ForegroundColor Yellow
$gw = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\api-gateway'; npm run dev" -PassThru
Start-Sleep -Seconds 2

# Start Auth Service
Write-Host "`n[3/12] Starting Auth Service (port 3001)..." -ForegroundColor Yellow
$auth = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\services\auth-service'; npm run dev" -PassThru
Start-Sleep -Seconds 2

# Start Billing Service
Write-Host "`n[4/12] Starting Billing Service (port 3005)..." -ForegroundColor Yellow
$billing = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\services\billing-service'; npm run dev" -PassThru
Start-Sleep -Seconds 1

# Start User Service
Write-Host "`n[5/12] Starting User Service (port 3002)..." -ForegroundColor Yellow
$user = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\services\user-service'; npm run dev" -PassThru
Start-Sleep -Seconds 1

# Start Customer Service
Write-Host "`n[6/12] Starting Customer Service (port 3003)..." -ForegroundColor Yellow
$customer = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\services\customer-service'; npm run dev" -PassThru
Start-Sleep -Seconds 1

# Start Sales Service
Write-Host "`n[7/12] Starting Sales Service (port 3004)..." -ForegroundColor Yellow
$sales = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\services\sales-service'; npm run dev" -PassThru
Start-Sleep -Seconds 1

# Start Inventory Service
Write-Host "`n[8/12] Starting Inventory Service (port 3006)..." -ForegroundColor Yellow
$inventory = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\services\inventory-service'; npm run dev" -PassThru
Start-Sleep -Seconds 1

# Start HR Service
Write-Host "`n[9/12] Starting HR Service (port 3007)..." -ForegroundColor Yellow
$hr = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\services\hr-service'; npm run dev" -PassThru
Start-Sleep -Seconds 1

# Start Notification Service
Write-Host "`n[10/12] Starting Notification Service (port 3008)..." -ForegroundColor Yellow
$notification = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\services\notification-service'; npm run dev" -PassThru
Start-Sleep -Seconds 1

# Start Report Service
Write-Host "`n[11/12] Starting Report Service (port 3009)..." -ForegroundColor Yellow
$report = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\services\report-service'; npm run dev" -PassThru
Start-Sleep -Seconds 1

# Start Frontend
Write-Host "`n[12/12] Starting Frontend (port 5173)..." -ForegroundColor Yellow
$frontend = Start-Process powershell -ArgumentList "-WindowStyle", "Minimized", "-NoExit", "-Command", "cd '$root\frontend'; npm run dev" -PassThru

Write-Host "`n=====================================" -ForegroundColor Green
Write-Host "  All services started!" -ForegroundColor Green
Write-Host "  Frontend:    http://localhost:5173" -ForegroundColor Green
Write-Host "  API Gateway: http://localhost:8080" -ForegroundColor Green
Write-Host "  Auth:        http://localhost:3001" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host "`nLogin credentials:" -ForegroundColor Cyan
Write-Host "  admin@crm.com     / Admin@1234" -ForegroundColor White
Write-Host "  hr@crm.com        / HrUser@1234" -ForegroundColor White
Write-Host "  sales@crm.com     / Sales@1234" -ForegroundColor White
Write-Host "  accounts@crm.com  / Accounts@1234" -ForegroundColor White
Write-Host "  manager@crm.com   / Manager@1234" -ForegroundColor White
