@echo off
title MailSort - Starting...

echo.
echo ========================================
echo   MailSort - Startup Script
echo ========================================
echo.

:: Kill anything on port 5000 (backend)
echo [1/4] Clearing port 5000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5000.*LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
    echo       Killed PID %%a
)

:: Kill anything on port 5173 (frontend)
echo [2/4] Clearing port 5173...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173.*LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
    echo       Killed PID %%a
)

timeout /t 1 /nobreak >nul

:: Start backend in a new window
echo [3/4] Starting backend (port 5000)...
start "MailSort Backend" cmd /k "cd /d %~dp0backend && npm run dev"

timeout /t 2 /nobreak >nul

:: Start frontend in a new window
echo [4/4] Starting frontend (port 5173)...
start "MailSort Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:5173
echo ========================================
echo.
echo Both servers started in separate windows.
echo Close this window anytime - servers keep running.
echo.
pause
