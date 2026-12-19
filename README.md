# Kanban Planner (看板)

AI-powered Kanban task planner. Type a goal, Gemini splits it into small tasks, drag cards across
**To-Do → In Progress → Review → Done**, and when a card reaches Done an AI summary is written in the background.
A dashboard shows status, completion and time analytics.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, @hello-pangea/dnd, Recharts, Axios |
| Backend | Java 17, Spring Boot 3.3, Spring Security + JWT (jjwt), Spring Data MongoDB |
| Database | MongoDB |
| AI | Gemini API (REST, called from the backend only) |
| Tests | JUnit 5, Mockito |
| DevOps | Maven, Docker, docker-compose |

## Architecture

```
React (Vite)  --HTTP/JSON + JWT-->  Spring Boot (modular monolith)  --> MongoDB
                                      ├─ controller  REST endpoints
                                      ├─ service     business logic (Task, User, Analytics, AI)
                                      ├─ repository  Spring Data MongoDB
                                      ├─ security    JWT filter
                                      └─ exception   global error handler
                                                    └──> Gemini API
```

## Run locally

Prerequisites: JDK 17, Maven, Node 18+, MongoDB (local or Docker), optional Gemini API key.

```bash
# 1. MongoDB
docker run -d --name mongo -p 27017:27017 mongo:7

# 2. Backend  (http://localhost:8080)
cd backend
export GEMINI_API_KEY=your_key        # optional, needed for AI features
cdc
mvn spring-boot:run
\Users\sandi\OneDrive\Desktop\kanban-planner\kanban-planner\backend
# 3. Frontend (http://localhost:5173)
cd frontend
Users\sandi\OneDrive\Desktop\kanban-planner\kanban-planner\frontend
npm install
npm run dev
```

On Windows PowerShell use `$env:GEMINI_API_KEY="your_key"` instead of `export`.

### Everything in Docker (MongoDB + backend)

```bash
cp .env.example .env     # fill JWT_SECRET and GEMINI_API_KEY
docker compose up --build
```

## REST API

All endpoints except `/api/auth/**` need `Authorization: Bearer <token>`.

| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register | Create account, returns token |
| POST | /api/auth/login | Log in, returns token |
| GET | /api/tasks?status=TODO | List own tasks (optional filter) |
| POST | /api/tasks | Create task |
| GET / PUT / DELETE | /api/tasks/{id} | Read, update, delete |
| PATCH | /api/tasks/{id}/status?status=DONE | Move card (drag and drop) |
| PATCH | /api/tasks/{id}/time?minutes=15 | Log time |
| PATCH | /api/tasks/{id}/subtasks/{subId}/toggle | Tick a sub-task |
| POST | /api/ai/breakdown | `{ "goal": "..." }` creates 5 to 6 tasks in To-Do |
| GET | /api/analytics | Dashboard data |

Errors always look like `{ timestamp, status, message, path }`.

## Concepts used

- Layered architecture: Controller → Service → Repository, DTOs instead of exposing entities
- `@RestControllerAdvice` global exception handling, Bean Validation
- Stateless JWT authentication, BCrypt password hashing, per-user data isolation
- `@Async` + `ThreadPoolTaskExecutor`: the AI summary runs on a background thread
- Java 17 records, Streams, Optional
- Unit tests with JUnit 5 and Mockito (`mvn test`)

## Security notes

- Never commit `.env` or API keys. Secrets come from environment variables.
- Set your own `JWT_SECRET` in production. The default in `application.properties` is for local development only.
- The Gemini key stays on the server, the browser never sees it.

## Deploy (free tiers)

- Database: MongoDB Atlas, set `MONGODB_URI`
- Backend: Render (Docker), set `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `CORS_ALLOWED_ORIGINS`
- Frontend: Vercel, set `VITE_API_URL=https://<your-backend>/api`

## Features for Japan DX

Kanban is a Japanese workflow idea, and this project focuses on visible flow, time tracking
and bottleneck analytics (kaizen), plus automatic documentation for every finished task.
