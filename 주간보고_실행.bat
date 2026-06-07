@echo off
title Weekly Report Dev Server

cd /d "%~dp0weekly-report"
if errorlevel 1 (
  echo weekly-report folder not found.
  pause
  exit /b 1
)

echo.
echo Starting dev server at http://localhost:5173
echo Press Ctrl+C to stop.
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:5173"
call npm run dev

if errorlevel 1 (
  echo.
  echo Failed to start dev server.
  pause
  exit /b 1
)

pause