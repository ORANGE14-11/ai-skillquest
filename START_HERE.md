# Start AI SkillQuest

## Requirements

- Windows 10/11 or macOS
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Internet access for the first build and for the browser-based Python engine
- Approximately 4 GB free RAM and 8 GB free disk space recommended

Java, Maven, Node.js, npm, and MySQL do not need to be installed separately when using Docker.

## Clone the private repository

Ask the repository owner to add your GitHub account as a collaborator, then clone and enter the project directory:

```bash
git clone https://github.com/ORANGE14-11/ai-skillquest.git
cd ai-skillquest
```

Run the startup commands below from this repository root. If GitHub rejects access, confirm that you are signed in with the invited account before troubleshooting Docker.

## Windows

1. Install and open Docker Desktop. Wait until Docker is running.
2. Open the project folder.
3. Double-click `START_WINDOWS.bat`, or run `docker compose up --build -d` in PowerShell.
4. Wait for the first build to finish.
5. Open **http://localhost:3000/**.

## macOS

1. Install and open Docker Desktop. Wait until Docker is running.
2. Right-click `START_MAC.command`, choose **Open**, and confirm.
3. If necessary, run the following in Terminal from the project folder:

```bash
chmod +x START_MAC.command STOP_MAC.command
./START_MAC.command
```

4. Open **http://localhost:3000/**.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | `nur.mita@skillquest.dev` | `demo123` |
| Teacher | `teacher@skillquest.dev` | `demo123` |

These are local development fixtures, not production credentials.

## Stop or restart

- Windows: run `STOP_WINDOWS.bat`.
- macOS: run `STOP_MAC.command`.
- Terminal: run `docker compose stop`.

Run the appropriate START file or `docker compose up -d` to start again. Stopping containers preserves the local database volume.

## Troubleshooting

### Docker is unavailable

Open Docker Desktop and wait until it is ready. Confirm with:

```bash
docker info
docker compose version
```

### Port 3000 or 8080 is already occupied

Choose different host ports:

```bash
SKILLQUEST_FRONTEND_PORT=3001 SKILLQUEST_BACKEND_PORT=8081 docker compose up --build -d
```

Then open `http://localhost:3001/`. On Windows PowerShell, set `$env:SKILLQUEST_FRONTEND_PORT` and `$env:SKILLQUEST_BACKEND_PORT` before running Docker Compose.

### Inspect errors

```bash
docker compose logs --tail=100
```

API health: `http://localhost:8080/api/health`

### Reset the local Docker database

Only if you intentionally want to delete all locally created SkillQuest data:

```bash
docker compose down -v
```

This permanently removes the Docker database volume. It does not delete the source code.

For manual developer startup and tests, see `README.md`.
