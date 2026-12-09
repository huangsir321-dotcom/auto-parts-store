@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Auto Parts Store - Local Dev Server

echo ============================================
echo   Auto Parts Store - local startup
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found.
  echo Please install Node.js LTS 20 or 22 from https://nodejs.org
  echo Then close this window and double-click start-windows.bat again.
  echo.
  pause
  exit /b 1
)

node -e "const v=process.versions.node.split('.').map(Number); if(v[0]<18 || (v[0]===18 && v[1]<18)) process.exit(1)"
if errorlevel 1 (
  echo [ERROR] Your Node.js version is too old. Need 18.18 or newer, 20/22 LTS recommended.
  node -v
  echo Download: https://nodejs.org
  echo.
  pause
  exit /b 1
)

echo Node version:
node -v
echo npm version:
call npm -v
echo.

if not exist "node_modules" (
  echo First run: installing dependencies, this may take a few minutes...
  call npm install
  if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed. Check your network and try again.
    echo If it keeps failing, screenshot this window and send it for help.
    pause
    exit /b 1
  )
  echo.
)

echo Starting dev server...
echo Browser will open http://localhost:3000 in a few seconds.
echo If the page says it cannot connect, wait a bit and refresh.
echo Keep this window open while using the site. Press Ctrl+C to stop.
echo.

start "" /min cmd /c "timeout /t 6 >nul & start http://localhost:3000"
call npm run dev

echo.
echo Server stopped.
pause
