@echo off
title Launching BeanSense...
echo ========================================================
echo               Starting BeanSense Web App
echo ========================================================
echo.

:: 1. Clean up existing processes running on port 8000 or 3000 if any
echo Checking for previously running servers on ports 8000 and 3000...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 8000,3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

echo.
:: 2. Launch FastAPI Backend
echo [1/2] Launching FastAPI Backend (http://127.0.0.1:8000)...
start "BeanSense - Backend" /D "%~dp0Backend" cmd /k "call venv\Scripts\activate.bat && python -m uvicorn api.index:app --host 127.0.0.1 --port 8000 --reload"

:: 3. Launch Next.js Frontend
echo [2/2] Launching Next.js Frontend (http://localhost:3000)...
start "BeanSense - Frontend" /D "%~dp0Frontend" cmd /k "npm run dev"

:: 4. Wait briefly and open browser
echo.
echo Waiting 5 seconds for services to boot up...
ping 127.0.0.1 -n 6 >nul

echo Opening http://localhost:3000 in your browser...
start http://localhost:3000

echo.
echo ========================================================
echo  BeanSense is running!
echo  - Frontend UI:  http://localhost:3000
echo  - Backend API:   http://127.0.0.1:8000
echo  - API Docs:      http://127.0.0.1:8000/docs
echo.
echo  Keep the terminal windows open while using the app.
echo ========================================================
echo.
pause

