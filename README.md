# AI SkillQuest

A bilingual full-stack learning platform with structured courses, teacher course management, enrollment and progress, assignments, cited course-document retrieval, optional backend-controlled AI, and browser-based Python practice.

The main application uses **React + TypeScript + Spring Boot + MySQL**. A focused **Vue 3 + Axios** companion demonstrates selected workflows against the same API.

## Features

- JWT authentication, BCrypt password hashing, RBAC, and resource-ownership checks.
- Course catalogue, teacher course/lesson CRUD, enrollment, and lesson completion.
- Assignments, submissions, quiz history, and Practice Lab attempt history.
- TXT, MD, PDF, DOCX, and PPTX document ingestion up to 5 MB.
- Document chunking, lexical or remote vectors, cosine retrieval, and source citations.
- English/Chinese interface, light/dark themes, and responsive layouts.
- Flyway-managed MySQL persistence.

## Technology

| Layer | Stack |
|---|---|
| Main frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Companion | Vue 3, TypeScript, Vue Router, Axios |
| Backend | Java 17, Spring Boot 3.5.8, Spring Security, Spring Data JPA |
| Database | MySQL, Flyway |
| Documents/RAG | Apache PDFBox, Apache POI, cosine retrieval |
| Optional AI | OpenAI-compatible backend HTTP API |
| Practice | CodeMirror and Pyodide in the browser |

## Fastest startup: Windows or macOS with Docker

1. Install and open [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Clone this repository and open a terminal in its root directory.
3. Start the application:

```bash
docker compose up --build -d
```

4. Open **http://localhost:3000/**. The API health endpoint is **http://localhost:8080/api/health**.

Convenience launchers are also included:

- Windows: `START_WINDOWS.bat`
- macOS: `START_MAC.command`

Stop with `docker compose stop`, `STOP_WINDOWS.bat`, or `STOP_MAC.command`. The local database volume is preserved when containers are stopped.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | `nur.mita@skillquest.dev` | `demo123` |
| Teacher | `teacher@skillquest.dev` | `demo123` |

These are development fixtures only. Do not expose this local configuration directly to the public internet.

## Developer startup without Docker

### Prerequisites

- Node.js 22 and npm
- JDK 17 or newer
- Maven
- MySQL
- Internet access for dependency installation and Pyodide CDN loading

### Install

```bash
npm ci
cd vue-client
npm ci
cd ..
```

### Configure MySQL and the backend

Start MySQL, then set values appropriate for your machine.

macOS/Linux:

```bash
export DB_URL='jdbc:mysql://localhost:3306/skillquest?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
export DB_USERNAME='root'
export DB_PASSWORD='your-local-mysql-password'
export JWT_SECRET='replace-with-a-random-local-secret-at-least-32-characters'
export AI_ENABLED='false'
```

Windows PowerShell:

```powershell
$env:DB_URL='jdbc:mysql://localhost:3306/skillquest?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME='root'
$env:DB_PASSWORD='your-local-mysql-password'
$env:JWT_SECRET='replace-with-a-random-local-secret-at-least-32-characters'
$env:AI_ENABLED='false'
```

Flyway creates and updates the schema on backend startup. Hibernate validates the schema rather than modifying it automatically.

### Run

```bash
npm run dev
```

The launcher starts Spring Boot on port 8080, waits for `/api/health`, and then starts Vite. Open the printed frontend URL, normally **http://localhost:3000/**.

To forward host and port arguments:

```bash
npm run dev -- --host 127.0.0.1 --port 7100
```

Run components separately if preferred:

```bash
npm run dev:backend
npm run dev:frontend
```

Optional Vue companion:

```bash
cd vue-client
npm run dev
# http://localhost:5174/
```

## Optional live AI

Live AI is disabled by default. Without credentials, course retrieval still returns genuine source metadata in `RETRIEVAL_ONLY` mode, unsupported queries return `NO_MATCH`, and general chat returns `503 AI_NOT_CONFIGURED`.

To enable live AI, configure an authorized provider only in the backend environment:

```bash
export AI_ENABLED='true'
export AI_API_KEY='your-real-provider-key'
export AI_BASE_URL='https://api.openai.com/v1'
export AI_CHAT_MODEL='gpt-4o-mini'
export AI_EMBEDDING_MODEL='text-embedding-3-small'
npm run dev:backend
```

Never commit real API keys or place them in frontend `VITE_*` variables. Re-ingest documents after changing embedding providers so all vectors use a consistent model.

Local hashed n-gram vectors are lexical retrieval helpers, not neural embeddings.

## Tests and checks

```bash
mvn -q -f backend/pom.xml test
npm run typecheck
npm run test:run
npm run lint
npm run build
cd vue-client
npm run build
cd ..
```

With MySQL and the application running:

```bash
node scripts/verify-mysql-api.mjs
node scripts/verify-ai-boundary.mjs
BASE_URL=http://127.0.0.1:3000 node scripts/verify-react-rest-browser.mjs
```

Start the Vue companion on port 5174 before running:

```bash
node scripts/verify-vue-browser.mjs
```

Browser scripts require Google Chrome. They detect the default installation path on macOS, Windows, and Linux; set `CHROME_PATH` if Chrome is installed elsewhere. Screenshots and results are written to the ignored `test-results/` directory. Run them only against a development/test database.

## Important limitations

- Live external AI requires an authorized provider and is disabled by default.
- The Vue client is a focused companion, not a complete replacement for React.
- Python exercises execute in browser Pyodide; saved results are not server-authoritative grades.
- OCR and malware scanning are not implemented.
- This repository is configured for local development and demonstration, not production deployment.
