# LeadFlow - Es Magico Assessment

A single-screen Lead Management lightweight CRM built for the Es Magico coding assessment. It allows sales reps to track leads, log discussion history, and manage follow-ups.

## 🚀 Tech Stack

* **Backend:** FastAPI (Python), SQLModel (Pydantic + SQLAlchemy)
* **Frontend:** React (Vite + TypeScript), Tailwind CSS, shadcn/ui (Radix)
* **Database:** PostgreSQL 15
* **Infrastructure:** Docker Compose

---

## 🛑 Current Progression (Hours 1-4 Complete)

### Architecture & Database (Done)
- [x] Monorepo structure established (`/frontend` and `/backend`).
- [x] Docker Compose orchestration running Postgres, FastAPI, and Vite with hot-reloading.
- [x] `Lead` and `Discussion` tables modeled via SQLModel.
- [x] Database seeded with 5 realistic dummy leads (including "Today" and "Overdue" follow-ups) per wireframe specifications.

### API Layer (Done)
- [x] Auto-generated Swagger documentation available at `http://localhost:8000/docs`.
- [x] CORS middleware configured for local Vite development.
- [x] `GET /api/leads` - Fetches all leads with optional `status` and `search` query parameters.
- [x] `POST /api/leads` - Creates a new lead (defaults to "New" status).
- [x] `GET /api/leads/{id}/discussions` - Fetches timeline in reverse chronological order.
- [x] `POST /api/leads/{id}/discussions` - Logs a note and updates the lead's status and `next_follow_up` date simultaneously.

### Frontend Scaffolding (Done)
- [x] Vite React application running on `http://localhost:5173`.
- [x] Tailwind CSS configured (using manual `postcss` bypass for v4 compatibility).
- [x] `shadcn/ui` initialized (Radix/Nova preset).
- [x] Required UI components installed (`button`, `badge`, `dialog`, `input`, `label`, `select`, `lucide-react`, `date-fns`).
- [x] API client (`api.ts`) built and successfully fetching the seeded database records into `App.tsx`.

---

## 🛠️ How to Start (or Restart) the Project

If you closed your terminal or restarted your machine, follow these steps to get everything running again perfectly.

### 1. Start the Docker Stack
Run this from the root `leadflow-esmagico` directory. This will spin up the database, backend, and frontend in detached mode (in the background).
```bash
docker-compose up -d