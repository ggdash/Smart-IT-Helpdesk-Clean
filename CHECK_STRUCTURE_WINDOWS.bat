@echo off
cd /d "%~dp0"
chcp 65001 >nul
if not exist "app\__init__.py" goto wrong
if not exist "app\bootstrap_cloud.py" goto wrong
if not exist "app\main.py" goto wrong
if not exist "app\static\index.html" goto wrong
if not exist "Dockerfile" goto wrong
if not exist "railway.json" goto wrong
if not exist "requirements.txt" goto wrong
echo.
echo [OK] PROJECT STRUCTURE IS CORRECT.
echo [OK] Upload the whole directory tree using GitHub Desktop.
echo.
pause
exit /b 0
:wrong
echo.
echo [ERROR] A required folder or file is missing.
echo You must see app\bootstrap_cloud.py and app\main.py INSIDE the app folder.
echo Extract the ZIP again and DO NOT move files from inside app to the root.
echo.
pause
exit /b 1
