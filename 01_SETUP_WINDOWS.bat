@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo ==========================================
echo  Smart IT Helpdesk - First-time Setup
echo ==========================================
where py >nul 2>&1
if %errorlevel% equ 0 (set "PYTHON=py -3") else (set "PYTHON=python")
if not exist ".venv\Scripts\python.exe" (
    %PYTHON% -m venv .venv
    if errorlevel 1 (echo Python not installed or virtual environment creation failed.& pause & exit /b 1)
)
call ".venv\Scripts\activate.bat"
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
if errorlevel 1 (echo Failed to install dependencies. Check internet and Python 3.12 / 3.13.& pause & exit /b 1)
if not exist ".env" copy /Y ".env.example" ".env" >nul
echo.
echo Create first ADMIN account, using your own strong password:
python -m app.bootstrap_admin
if errorlevel 1 (echo Administrator setup error.& pause & exit /b 1)
echo.
echo Setup complete. Run 02_START_WINDOWS.bat
pause
