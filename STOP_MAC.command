#!/bin/bash
set -u
cd "$(dirname "$0")"
echo 'Stopping AI SkillQuest. Your database will be preserved.'
docker compose stop
read -r -p 'Press Return to close...'
