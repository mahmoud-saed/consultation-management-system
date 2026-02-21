# Consultation Management System (CMS)

A full-stack mini application for managing patients, consultations, and AI-generated consultation summaries.

**Stack:** Django + Django REST Framework (backend) | React + Vite (frontend) | SQLite | OpenAI (optional)

---

## Quick Start (Local Development)

### Prerequisites

- Python 3.12+
- Node.js 18+

### 1. Backend

```bash
cd backend

# Create and activate a virtual environment (recommended)
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env as needed (AI_PROVIDER=mock works out of the box)

# Run migrations and start the server
python manage.py migrate
python manage.py runserver
```

The API is available at **http://localhost:8000/api/**.

### 2. Frontend

```bash
cd frontend

npm install
npm run dev
```

The app opens at **http://localhost:5173**. It proxies `/api/*` requests to the Django backend automatically.

---

## Quick Start (Docker)

```bash
# Copy env file
cp backend/.env.example backend/.env

# Build and run
docker compose up --build
```

- Frontend: **http://localhost**
- Backend API: **http://localhost:8000/api/**

---

## API Endpoints

| Method | Endpoint                                | Description                     |
| ------ | --------------------------------------- | ------------------------------- |
| POST   | `/api/patients/`                        | Create a patient                |
| GET    | `/api/patients/`                        | List all patients               |
| POST   | `/api/consultations/`                   | Create a consultation           |
| GET    | `/api/consultations/`                   | List all consultations          |
| GET    | `/api/consultations/?patient={id}`      | Filter consultations by patient |
| POST   | `/api/consultations/{id}/generate-summary/` | Generate AI summary         |

---

## Environment Variables

| Variable           | Default | Description                                 |
| ------------------ | ------- | ------------------------------------------- |
| `AI_PROVIDER`      | `mock`  | `mock` for fake summaries, `openai` for real |
| `OPENAI_API_KEY`   | (empty) | Required when `AI_PROVIDER=openai`          |
| `DJANGO_SECRET_KEY`| (auto)  | Django secret key for production             |
| `DEBUG`            | `True`  | Set to `False` in production                |
| `ALLOWED_HOSTS`    | `localhost,127.0.0.1` | Comma-separated allowed hosts |

---

## Project Structure

```
├── backend/
│   ├── config/          # Django project settings & URL config
│   ├── patients/        # Patient model, serializer, views
│   ├── consultations/   # Consultation model, serializer, views
│   ├── services/        # AI client abstraction (OpenAI + mock)
│   ├── manage.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios HTTP client
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components (Patients, Consultations)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   ├── nginx.conf       # Production nginx config for Docker
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## Assumptions

- Only list and create operations are implemented for patients/consultations (no update/delete).
- `ai_summary` is stored as a JSON-formatted text string, not a separate schema.
- Authentication is not required (no user accounts/roles).
- The mock AI provider returns a realistic but static summary structure.
