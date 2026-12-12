$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
$env:PYTHONPATH = "$PSScriptRoot\backend"

Write-Host "========================================================" -ForegroundColor Green
Write-Host "      Starting Commute Buddies (Delhi NCR)            " -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Green

Write-Host "`n[1/2] Starting Backend Server on http://0.0.0.0:8000 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; `$env:PYTHONPATH='.'; python -m uvicorn app.main:app --host 0.0.0.0 --port 8000"

Write-Host "[2/2] Starting Frontend Vite Server on http://0.0.0.0:5173 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm.cmd run dev -- --host 0.0.0.0"

Start-Sleep -Seconds 3
Start-Process "http://localhost:5173/"

Write-Host "`nAll services running!" -ForegroundColor Green
Write-Host "- Frontend: http://localhost:5173/" -ForegroundColor Yellow
Write-Host "- Backend Docs: http://localhost:8000/docs" -ForegroundColor Yellow
