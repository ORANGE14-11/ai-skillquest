#!/bin/bash
set -u
cd "$(dirname "$0")"

printf '%s\n' '========================================' '  AI SkillQuest - Portable Setup' '========================================' ''

if ! command -v docker >/dev/null 2>&1; then
  echo 'Docker Desktop is not installed or is not in PATH.'
  echo 'Install it from https://www.docker.com/products/docker-desktop/'
  echo 'Then restart your computer and run this file again.'
  read -r -p 'Press Return to close...'
  exit 1
fi

if ! docker compose version >/dev/null 2>&1; then
  echo 'Docker Compose is unavailable. Update Docker Desktop and try again.'
  read -r -p 'Press Return to close...'
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo 'Docker Desktop is not running yet.'
  echo 'Start Docker Desktop, wait until it is ready, then run this file again.'
  read -r -p 'Press Return to close...'
  exit 1
fi

echo 'Building and starting MySQL, the API, and the website.'
echo 'The first run can take several minutes while dependencies download.'
echo
if ! docker compose up --build -d; then
  docker compose logs --tail=80
  read -r -p 'Press Return to close...'
  exit 1
fi

READY=0
for ATTEMPT in $(seq 1 180); do
  if curl -fsS --max-time 3 http://127.0.0.1:3000/ >/dev/null 2>&1 && \
     curl -fsS --max-time 3 http://127.0.0.1:8080/api/health >/dev/null 2>&1; then
    READY=1
    break
  fi
  echo "Waiting for SkillQuest to become ready... attempt ${ATTEMPT} of 180"
  sleep 2
done

if [ "$READY" -ne 1 ]; then
  echo 'SkillQuest did not become ready. Recent service logs follow.'
  docker compose logs --tail=80
  read -r -p 'Press Return to close...'
  exit 1
fi

echo
echo 'SkillQuest is ready at http://localhost:3000/'
open 'http://localhost:3000/'
echo
echo 'Student: nur.mita@skillquest.dev / demo123'
echo 'Teacher: teacher@skillquest.dev / demo123'
echo
echo 'Keep Docker Desktop running. Use STOP_MAC.command to stop SkillQuest.'
read -r -p 'Press Return to close...'
