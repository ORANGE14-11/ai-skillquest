@echo off
setlocal
cd /d "%~dp0"
echo Stopping AI SkillQuest. Your database will be preserved.
docker compose stop
pause
