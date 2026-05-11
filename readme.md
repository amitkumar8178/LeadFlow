# LeadFlow - CRM Assessment

A single-screen Lead Management tool built as a lightweight CRM. It allows sales reps to track leads, log discussion history, and manage follow-ups.

## 🚀 Tech Stack

* **Backend:** FastAPI (Python), SQLModel (Pydantic + SQLAlchemy)
* **Frontend:** React (Vite + TypeScript), Tailwind CSS v4, shadcn/ui components
* **Database:** PostgreSQL (via Docker) or SQLite (Local development)
* **Infrastructure:** Docker Compose

---

## 🛠️ Setup & Running the Application

There are two ways to run the application: using Docker (recommended) or running locally.

### Option 1: Docker Compose (Recommended)

This method spins up the Postgres database, FastAPI backend, and React frontend inside isolated containers.

1. **Prerequisites:** Ensure you have [Docker](https://docs.docker.com/get-docker/) and Docker Compose installed.
2. **Environment Variables:** Copy `.env.example` to `.env` if you want to modify credentials, though the defaults will work out of the box.
   ```bash
   cp .env.example .env
   ```
3. **Start the Stack:**
   ```bash
   docker-compose up -d --build
   ```
4. **Access the Apps:**
   - **Frontend UI:** [http://localhost:5173](http://localhost:5173)
   - **Backend API Docs (Swagger):** [http://localhost:8000/docs](http://localhost:8000/docs)

To stop the stack, run: `docker-compose down`

### Option 2: Local Development (Without Docker)

This method runs the backend with a local SQLite database and the frontend natively on your machine using Node.js.

**1. Start the Backend:**
```bash
cd backend
# Create a virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server (SQLite DB will be created and seeded automatically)
uvicorn main:app --reload --port 8000
```

**2. Start the Frontend:**
Open a new terminal window:
```bash
cd frontend

# Install Node modules
npm install

# Start the Vite development server
npm run dev
```

**Access the App:** Navigate to [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🎯 Features Implemented

* **Single Page Dashboard:** View all your leads, statistics, and follow-ups on one visually premium screen.
* **Smart Filtering & Search:** Filter by pipeline status (New, Qualified, Won, etc.) or search dynamically by name.
* **Pinned Follow-ups:** Leads with a follow-up scheduled for *today* are pinned to the top.
* **Overdue Highlights:** If a follow-up date has passed, the badge automatically turns red to alert the sales rep.
* **Timeline Dialog:** Clicking a lead opens their history. Add notes, change their status, and set future follow-ups all from one modal. The UI updates instantly.
* **Auto-Seeding:** The database automatically seeds itself with dummy data (including overdue and today's follow-ups) on first launch.

## 📁 Repository Structure

* `/backend` - FastAPI application, database schemas (`models.py`), endpoints (`main.py`), and auto-seeding logic (`seed.py`).
* `/frontend` - Vite React application, API client (`src/api.ts`), and UI components (`src/App.tsx`).
* `docker-compose.yml` - Orchestrates the DB, Backend, and Frontend containers.