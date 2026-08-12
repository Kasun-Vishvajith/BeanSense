@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title BeanSense - Interactive Web App Controller

echo ========================================================
echo         BeanSense - Web App Launcher & Controller
echo ========================================================
echo.

goto start_app

:check_dependencies
echo [1/4] Checking and verifying required dependencies...

:: 1A. Python Backend Dependencies
if not exist "%~dp0Backend\venv\Scripts\activate.bat" (
    echo.
    echo [Python] Virtual environment missing. Creating venv in Backend...
    cd /d "%~dp0Backend"
    python -m venv venv
    call venv\Scripts\activate.bat
    echo [Python] Installing required packages from requirements.txt...
    python -m pip install --upgrade pip
    pip install -r requirements.txt
    cd /d "%~dp0"
    echo [Python] Dependencies installed successfully.
) else (
    echo [Python] Virtual environment verified. Ensuring required packages are installed...
    cd /d "%~dp0Backend"
    call venv\Scripts\activate.bat
    pip install -r requirements.txt >nul 2>&1
    cd /d "%~dp0"
    echo [Python] Dependencies verified.
)

:: 1B. Node.js Frontend Dependencies
if not exist "%~dp0Frontend\node_modules\" (
    echo.
    echo [Node.js] Frontend node_modules missing. Installing npm packages...
    cd /d "%~dp0Frontend"
    call npm install
    cd /d "%~dp0"
    echo [Node.js] Dependencies installed successfully.
) else (
    echo [Node.js] Frontend dependencies verified.
)
echo.
goto :eof

:stop_services
echo [Stop] Terminating existing servers on ports 8000 and 3000...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 8000,3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"
echo [Stop] All background services stopped.
goto :eof

:wait_until_online
echo [Status] Polling services until fully online...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$bOnline = $false; $fOnline = $false; $timeout = 45; $start = Get-Date; while (((Get-Date) - $start).TotalSeconds -lt $timeout) { try { if (-not $bOnline) { $resB = Invoke-WebRequest -Uri 'http://127.0.0.1:8000/api/health' -UseBasicParsing -TimeoutSec 2; if ($resB.StatusCode -eq 200) { $bOnline = $true; Write-Host '  [OK] Backend API is online (http://127.0.0.1:8000)' -ForegroundColor Green } } } catch {} try { if (-not $fOnline) { $resF = Invoke-WebRequest -Uri 'http://localhost:3000' -UseBasicParsing -TimeoutSec 2; if ($resF.StatusCode -eq 200) { $fOnline = $true; Write-Host '  [OK] Frontend UI is online (http://localhost:3000)' -ForegroundColor Green } } } catch {} if ($bOnline -and $fOnline) { break } Start-Sleep -Seconds 1 }; if ($bOnline -and $fOnline) { Write-Host '[SUCCESS] Both Backend and Frontend are fully online!' -ForegroundColor Cyan } else { Write-Host '[WARNING] Timeout waiting for services. Opening browser anyway...' -ForegroundColor Yellow }"
goto :eof

:start_app
call :check_dependencies
call :stop_services

echo.
echo [2/4] Launching FastAPI Backend on http://127.0.0.1:8000...
start "BeanSense - FastAPI Backend" /D "%~dp0Backend" cmd /k "call venv\Scripts\activate.bat && python -m uvicorn api.index:app --host 127.0.0.1 --port 8000 --reload"

echo [3/4] Launching Next.js Frontend on http://localhost:3000...
start "BeanSense - Next.js Frontend" /D "%~dp0Frontend" cmd /k "npm run dev"

echo.
echo [4/4] Waiting for services to boot up...
call :wait_until_online

echo.
echo Opening http://localhost:3000 in default browser...
start http://localhost:3000

goto menu

:menu
echo.
echo ========================================================
echo         BeanSense - Interactive Control Panel
echo ========================================================
echo  Frontend UI:  http://localhost:3000
echo  Backend API:   http://127.0.0.1:8000
echo  API Docs:      http://127.0.0.1:8000/docs
echo --------------------------------------------------------
echo  [1] Refresh / Re-open Web Browser
echo  [2] Restart Backend & Frontend Services
echo  [3] Stop All Services
echo  [4] Re-check & Install Required Dependencies
echo  [5] Exit Control Panel
echo ========================================================
set /p choice="Select an option [1-5]: "

if "%choice%"=="1" (
    echo Opening http://localhost:3000...
    start http://localhost:3000
    goto menu
)
if "%choice%"=="2" (
    echo.
    echo Restarting Backend & Frontend services...
    call :stop_services
    echo Launching Backend...
    start "BeanSense - FastAPI Backend" /D "%~dp0Backend" cmd /k "call venv\Scripts\activate.bat && python -m uvicorn api.index:app --host 127.0.0.1 --port 8000 --reload"
    echo Launching Frontend...
    start "BeanSense - Next.js Frontend" /D "%~dp0Frontend" cmd /k "npm run dev"
    call :wait_until_online
    start http://localhost:3000
    goto menu
)
if "%choice%"=="3" (
    call :stop_services
    echo All services stopped successfully.
    goto menu
)
if "%choice%"=="4" (
    call :check_dependencies
    goto menu
)
if "%choice%"=="5" (
    echo Exiting control panel...
    exit /b 0
)

echo.
echo Invalid selection. Please choose a number from 1 to 5.
goto menu
