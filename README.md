# SniperThink Full Stack Assignment

Production-style full-stack implementation covering both assignment parts:

- **Part 1:** interactive React storytelling section with animated strategy steps and interest capture
- **Part 2:** asynchronous file-processing system using Express, PostgreSQL, Redis, and background workers

## Tech Stack

### Frontend
- React 18
- Vite
- Framer Motion
- Axios
- CSS Modules
- React Hook Form

### Backend
- Node.js + Express
- PostgreSQL + Sequelize
- Redis + Bull queue
- Multer for uploads
- `pdf-parse` for PDF extraction
- Winston + Morgan for logging

## Project Structure

```text
Full Stack Ass/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar/
│   │   │   ├── Hero/
│   │   │   ├── StrategyFlow/
│   │   │   ├── InterestModal/
│   │   │   └── FileUpload/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── vite.config.js
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── workers/
│   ├── uploads/
│   ├── server.js
│   ├── schema.sql
│   └── docker-compose.yml
└── README.md
```

## Implemented Features

### Part 1 — Interactive Strategy Flow
- Data-driven strategy steps from [frontend/src/data/strategySteps.js](frontend/src/data/strategySteps.js)
- Scroll-driven storytelling section in [frontend/src/components/StrategyFlow/StrategyFlow.jsx](frontend/src/components/StrategyFlow/StrategyFlow.jsx)
- Unique step animations, progress indication, and hover/click interactions
- Interest capture flow posting to `/api/interest`
- Responsive React UI composed in [frontend/src/App.jsx](frontend/src/App.jsx)

### Part 2 — Distributed File Processing
- PDF/TXT upload with 10 MB limit
- Upload endpoint creates DB records and enqueues jobs
- Worker consumes queue jobs concurrently
- Extracts text, word count, paragraph count, sentence count, character count, and top keywords
- Tracks job status as `pending`, `processing`, `completed`, or `failed`
- Stores processed results for later retrieval

## Local Development

### Prerequisites

- Node.js 18+
- npm
- PostgreSQL 14+
- Redis 7+

## 1) Backend setup

From [backend](backend):

```powershell
cd "e:\Full Stack Ass\backend"
npm install
```

Create `.env` from [backend/.env.example](backend/.env.example).

Example values:

```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sniperthink_db
DB_USER=postgres
DB_PASSWORD=your_password
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
FRONTEND_URL=http://localhost:5173
WORKER_CONCURRENCY=3
```

### PostgreSQL options

#### Option A — use Docker for PostgreSQL

The compose file in [backend/docker-compose.yml](backend/docker-compose.yml) starts PostgreSQL and mounts [backend/schema.sql](backend/schema.sql) on first boot.

```powershell
cd "e:\Full Stack Ass\backend"
docker compose up -d postgres
```

#### Option B — use your local PostgreSQL instance

Create the database and apply the schema manually:

```sql
CREATE DATABASE sniperthink_db;
```

Then:

```powershell
psql -U postgres -d sniperthink_db -f schema.sql
```

### Redis

Make sure Redis is reachable on `localhost:6379`.

If you do not already have Redis running, start one yourself. Example using Docker:

```powershell
docker run -d --name sniperthink-redis -p 6379:6379 redis:7-alpine
```

## 2) Start backend services

### API server

```powershell
cd "e:\Full Stack Ass\backend"
npm run dev
```

The API runs on `http://localhost:5000`.

### Worker

In a second terminal:

```powershell
cd "e:\Full Stack Ass\backend"
npm run worker
```

The worker process is implemented in [backend/workers/fileProcessor.js](backend/workers/fileProcessor.js).

## 3) Frontend setup

In a third terminal:

```powershell
cd "e:\Full Stack Ass\frontend"
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

The Vite proxy in [frontend/vite.config.js](frontend/vite.config.js) forwards `/api` requests to `http://localhost:5000` during local development.

## Run Order

Recommended startup order:

1. PostgreSQL
2. Redis
3. Backend API
4. Worker
5. Frontend

## API Reference

### Health

#### `GET /api/health`

Response:

```json
{
  "status": "ok",
  "timestamp": "2026-03-13T06:16:28.755Z"
}
```

### Interest API

#### `POST /api/interest`

Request:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "selectedStep": "Precision Discovery"
}
```

Success response:

```json
{
  "success": true,
  "message": "Thanks Jane! Your interest in \"Precision Discovery\" has been recorded.",
  "id": "uuid"
}
```

### File Processing API

#### `POST /api/upload`

Multipart form-data:

- field name: `file`
- allowed types: `.pdf`, `.txt`
- max size: `10MB`

Response:

```json
{
  "message": "File uploaded successfully. Processing started.",
  "jobId": "uuid",
  "fileId": "uuid",
  "fileName": "report.pdf"
}
```

#### `GET /api/jobs`

Returns recent jobs.

#### `GET /api/jobs/:jobId/status`

Example:

```json
{
  "jobId": "12345",
  "status": "processing",
  "progress": 60,
  "attempts": 1,
  "file": {
    "original_name": "report.pdf",
    "file_type": "pdf",
    "file_size": 204800
  },
  "errorMessage": null
}
```

#### `GET /api/jobs/:jobId/result`

Example:

```json
{
  "jobId": "12345",
  "wordCount": 1200,
  "paragraphCount": 35,
  "topKeywords": ["system", "data", "process"],
  "characterCount": 6800,
  "sentenceCount": 78,
  "processingTimeMs": 342
}
```

## Job Lifecycle

The backend tracks these states:

- `pending`
- `processing`
- `completed`
- `failed`

Progress updates currently move through these stages in [backend/workers/fileProcessor.js](backend/workers/fileProcessor.js):

- `10%` when processing starts
- `30%` before analysis begins
- `75%` after analysis completes
- `100%` after result persistence

Failed jobs retry up to 3 times with exponential backoff through Bull queue settings in [backend/services/queueService.js](backend/services/queueService.js).

## Database Schema

Schema source: [backend/schema.sql](backend/schema.sql)

Tables:

- `users`
- `files`
- `jobs`
- `results`
- `interest_entries`

## Frontend Architecture Notes

- Main app shell: [frontend/src/App.jsx](frontend/src/App.jsx)
- Strategy section: [frontend/src/components/StrategyFlow/StrategyFlow.jsx](frontend/src/components/StrategyFlow/StrategyFlow.jsx)
- File upload demo UI: [frontend/src/components/FileUpload/FileUpload.jsx](frontend/src/components/FileUpload/FileUpload.jsx)
- Shared API client: [frontend/src/services/api.js](frontend/src/services/api.js)
- Scroll/visibility hooks: [frontend/src/hooks](frontend/src/hooks)

The strategy steps are dynamically rendered from structured data instead of hardcoded JSX.

## Backend Architecture Notes

- Server bootstrap: [backend/server.js](backend/server.js)
- Upload controller: [backend/controllers/uploadController.js](backend/controllers/uploadController.js)
- Job controller: [backend/controllers/jobController.js](backend/controllers/jobController.js)
- Interest controller: [backend/controllers/interestController.js](backend/controllers/interestController.js)
- Queue setup: [backend/services/queueService.js](backend/services/queueService.js)
- File analysis logic: [backend/services/fileService.js](backend/services/fileService.js)
- Worker process: [backend/workers/fileProcessor.js](backend/workers/fileProcessor.js)

## Troubleshooting

### Port 5000 already in use

The backend dev script in [backend/package.json](backend/package.json) already runs `npx kill-port 5000` before starting nodemon.

If stale processes still exist, run:

```powershell
Get-CimInstance Win32_Process | Where-Object { $_.Name -in @('node.exe','cmd.exe') -and ($_.CommandLine -match 'server\.js' -or $_.CommandLine -match 'nodemon') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
```

Then restart:

```powershell
cd "e:\Full Stack Ass\backend"
npm run dev
```

### Redis connection refused

Make sure a Redis instance is actually listening on port `6379` and matches [backend/.env.example](backend/.env.example).

### PostgreSQL connection refused

Make sure PostgreSQL is running on `5432` and the credentials in `.env` are correct.

## Build Commands

### Frontend

```powershell
cd "e:\Full Stack Ass\frontend"
npm run build
```

### Backend

```powershell
cd "e:\Full Stack Ass\backend"
npm start
```

## Suggested Deployment Split

- Frontend: Vercel
- Backend API: Render / Railway / Fly.io
- Worker: separate service/process using the same codebase and Redis
- Database: PostgreSQL
- Queue broker: Redis

## Notes

- Uploaded files are stored under [backend/uploads](backend/uploads)
- Logs are written under [backend/logs](backend/logs)
- Backend sync uses `sequelize.sync({ alter: false })` to avoid destructive enum casting issues against the existing schema
