@echo off
setlocal
cd /d "%~dp0desktop\app"
echo ================================================
echo GTA 6 Notify Desktop 5.2.1 - Windows installer
echo ================================================
where node >nul 2>nul || (echo Node.js 20 or newer is required. & pause & exit /b 1)
where npm >nul 2>nul || (echo npm was not found. Install Node.js 20 or newer. & pause & exit /b 1)
echo [1/2] Installing locked dependencies...
call npm ci
if errorlevel 1 (echo Dependency installation failed. & pause & exit /b 1)
echo [2/2] Building Windows NSIS installer...
call npm run dist
if errorlevel 1 (echo Installer build failed. & pause & exit /b 1)
echo.
echo Build complete. Check desktop\app\release\ for the Setup.exe file.
pause
