@echo off
chcp 65001 > nul
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
    echo Please run 01_SETUP_WINDOWS.bat first.
    pause
    exit /b 1
)
call ".venv\Scripts\activate.bat"
python start_server.py
pause
