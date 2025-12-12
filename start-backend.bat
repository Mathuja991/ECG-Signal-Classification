@echo off
echo ========================================
echo  Hospital ECG System - Backend Server
echo ========================================
echo.

cd /d "%~dp0backend"

REM Check if virtual environment exists
if not exist "venv\" (
    echo Creating virtual environment...
    python -m venv venv
    echo.
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Check if dependencies are installed
if not exist "venv\Lib\site-packages\fastapi\" (
    echo Installing dependencies...
    pip install -r requirements.txt
    echo.
)

REM Check if .env exists
if not exist ".env" (
    echo Creating .env file from template...
    copy .env.example .env
    echo.
    echo IMPORTANT: Please edit backend\.env with your database password!
    echo.
    pause
)

REM Check if model file exists
if not exist "models\ecg_cnn_lstm.h5" (
    echo.
    echo WARNING: Model file not found!
    echo Please place your ecg_cnn_lstm.h5 file in: backend\models\
    echo.
    pause
)

echo Starting backend server...
echo.
echo Backend will run on: http://localhost:8000
echo API docs available at: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo.

python main.py

pause
