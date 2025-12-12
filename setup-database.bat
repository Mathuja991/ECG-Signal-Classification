@echo off
echo ========================================
echo  Hospital ECG System - Setup Database
echo ========================================
echo.

echo This script will set up the PostgreSQL database for the ECG system.
echo.
echo Prerequisites:
echo - PostgreSQL must be installed
echo - You should know your PostgreSQL password
echo.
pause

echo.
echo Step 1: Creating database...
echo.

createdb -U postgres ecg_hospital

if %ERRORLEVEL% EQU 0 (
    echo Database created successfully!
) else (
    echo.
    echo If you got an error, the database might already exist.
    echo That's okay - continuing...
)

echo.
echo Step 2: Creating tables...
echo.

cd /d "%~dp0"

psql -U postgres -d ecg_hospital -f database\schema.sql

if %ERRORLEVEL% EQU 0 (
    echo Tables created successfully!
) else (
    echo.
    echo Error creating tables. Please check PostgreSQL is running.
    pause
    exit /b 1
)

echo.
echo Step 3: Loading sample data (optional)...
echo.
set /p LOAD_SAMPLE="Do you want to load sample users and patients? (Y/N): "

if /i "%LOAD_SAMPLE%"=="Y" (
    psql -U postgres -d ecg_hospital -f database\seed.sql
    echo Sample data loaded!
    echo.
    echo You can now login with:
    echo   Username: admin
    echo   Password: password123
)

echo.
echo ========================================
echo  Database setup complete!
echo ========================================
echo.
pause
