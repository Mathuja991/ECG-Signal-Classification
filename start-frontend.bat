@echo off
echo ========================================
echo  Hospital ECG System - Frontend
echo ========================================
echo.

cd /d "%~dp0frontend"

REM Check if node_modules exists
if not exist "node_modules\" (
    echo Installing dependencies - this may take a few minutes...
    call npm install
    echo.
)

REM Check if .env.local exists
if not exist ".env.local" (
    echo Creating .env.local file from template...
    copy .env.local.example .env.local
    echo.
)

echo Starting frontend development server...
echo.
echo Frontend will run on: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev

pause
