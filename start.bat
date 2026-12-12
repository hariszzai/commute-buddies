@echo off
echo ========================================================
echo       Starting Commute Buddies (Delhi NCR)
echo ========================================================
echo.

set "PATH=C:\Users\User\AppData\Local\Programs\Python\Python312;C:\Program Files\nodejs;%PATH%"

echo [1/2] Starting FastAPI Backend on http://0.0.0.0:8000 ...
start "Commute Buddies - Backend" cmd /k "cd backend && set PYTHONPATH=. && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000"

echo [2/2] Starting React + Vite Frontend on http://0.0.0.0:5173 ...
start "Commute Buddies - Frontend" cmd /k "cd frontend && npm.cmd run dev -- --host 0.0.0.0"

echo.
echo ========================================================
echo All services launched!
echo - Web Application: http://localhost:5173/
echo - Backend API Docs: http://localhost:8000/docs
echo ========================================================
timeout /t 5
start http://localhost:5173/
