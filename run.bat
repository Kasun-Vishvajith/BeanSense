@echo off
title BeanSense — Minimalist Modern Web App Launcher
echo ========================================================
echo         🫘 BeanSense — Minimalist Modern App
echo ========================================================
echo.

:: 1. Clean up existing processes running on port 8000 or 3000 if any
echo [1/4] Checking & clearing existing servers on ports 8000 and 3000...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 8000,3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

:: 2. Check Frontend node_modules
if not exist "%~dp0Frontend\node_modules\" (
    echo.
    echo [2/4] Frontend node_modules missing. Installing dependencies...
    cd /d "%~dp0Frontend"
    call npm install
    cd /d "%~dp0"
) else (
    echo [2/4] Frontend dependencies verified.
)

:: 3. Launch FastAPI Backend
echo [3/4] Launching FastAPI Backend (http://127.0.0.1:8000)...
start "BeanSense - FastAPI Backend" /D "%~dp0Backend" cmd /k "call venv\Scripts\activate.bat && python -m uvicorn api.index:app --host 127.0.0.1 --port 8000 --reload"

:: 4. Launch Next.js Frontend
echo [4/4] Launching Next.js Dev Server (http://localhost:3000)...
start "BeanSense - Next.js Frontend" /D "%~dp0Frontend" cmd /k "npm run dev"

:: 5. Wait briefly and open browser
echo.
echo Waiting for backend and frontend services to boot up...
ping 127.0.0.1 -n 5 >nul

echo Opening http://localhost:3000 in your browser...
start http://localhost:3000

echo.
echo ========================================================
echo  🫘 BeanSense is live!
echo  - Frontend UI:  http://localhost:3000
echo  - Backend API:   http://127.0.0.1:8000
echo  - API Docs:      http://127.0.0.1:8000/docs
echo.
echo  Keep the opened terminal windows running in the background.
echo ========================================================
echo.
pause
