@echo off
setlocal EnableExtensions
title AI SkillQuest - Windows Launcher
cd /d "%~dp0"

echo ========================================
echo   AI SkillQuest - Portable Setup
echo ========================================
echo.

where docker >nul 2>nul
if errorlevel 1 (
  echo Docker Desktop is not installed or is not in PATH.
  echo Install it from https://www.docker.com/products/docker-desktop/
  echo Then restart your computer and run this file again.
  pause
  exit /b 1
)

docker compose version >nul 2>nul
if errorlevel 1 (
  echo Docker Compose is unavailable. Update Docker Desktop and try again.
  pause
  exit /b 1
)

docker info >nul 2>nul
if errorlevel 1 (
  echo Docker Desktop is not running yet.
  echo Start Docker Desktop, wait until it is ready, then run this file again.
  pause
  exit /b 1
)

echo Building and starting MySQL, the API, and the website.
echo The first run can take several minutes while dependencies download.
echo.
docker compose up --build -d
if errorlevel 1 goto :failed

set /a ATTEMPT=0
:wait_for_web
set /a ATTEMPT+=1
if %ATTEMPT% GTR 180 goto :failed
powershell -NoProfile -Command "try { $web = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:3000/' -TimeoutSec 3; $api = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8080/api/health' -TimeoutSec 3; if ($web.StatusCode -eq 200 -and $api.StatusCode -eq 200) { exit 0 } } catch {}; exit 1" >nul 2>nul
if not errorlevel 1 goto :ready
echo Waiting for SkillQuest to become ready... attempt %ATTEMPT% of 180
timeout /t 2 /nobreak >nul
goto :wait_for_web

:ready
echo.
echo SkillQuest is ready at http://localhost:3000/
start "" "http://localhost:3000/"
echo.
echo Student: nur.mita@skillquest.dev / demo123
echo Teacher: teacher@skillquest.dev / demo123
echo.
echo Keep Docker Desktop running. Use STOP_WINDOWS.bat to stop SkillQuest.
pause
exit /b 0

:failed
echo.
echo SkillQuest did not become ready. Recent service logs follow.
docker compose logs --tail=80
echo.
echo Keep this window open and read START_HERE.md for troubleshooting.
pause
exit /b 1
