# Work Tracker Digital

Digital Marketing department work tracker for **Kreativefolio Marketing
Management L.L.C.** Next.js frontend + Django REST Framework backend.

```
.
├── backend/    Django + Django REST Framework API (JWT auth)
└── frontend/   Next.js (TypeScript, App Router, Tailwind)
```

## What it does

- **Login / Register** are the first screens. Registration collects full
  name, phone, email, password, and a role (`Digital Marketer` or
  `Manager`).
- **Manager is invite-gated**: picking the Manager role at registration
  requires a secret invite code (`MANAGER_INVITE_CODE` in `backend/.env`),
  so random signups can't grant themselves admin access.
- **Digital Marketers** get full CRUD on their own Daily Tracker, SEO
  Tracker, and Task Tracker entries, plus shared read/write access to the
  Clients and Weekly Targets lists.
- **Managers** see and can edit/delete *every* employee's entries across
  all modules, plus a **Team** page listing every registered account with
  the ability to delete an employee's account.
- Modules mirror the original tracker spreadsheet: **Dashboard**, **Daily
  Tracker**, **Task Tracker**, **SEO Tracker**, **Weekly Targets**
  (which also manages the Clients list).

## Backend (Django)

macOS/Linux/Git Bash:

```bash
cd backend
python -m venv venv
source venv/Scripts/activate
pip install -r requirements.txt
cp .env.example .env              # set MANAGER_INVITE_CODE and a real SECRET_KEY
python manage.py migrate
python manage.py runserver
```

Windows PowerShell (run as separate lines, not chained with `&&`):

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env       # set MANAGER_INVITE_CODE and a real SECRET_KEY
python manage.py migrate
python manage.py runserver
```

If `Activate.ps1` fails with a script-execution-policy error, run once
(as your normal user, not admin):

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Runs at http://127.0.0.1:8000.

- `GET /api/health/` — health check
- `POST /api/auth/register/`, `POST /api/auth/login/`, `POST /api/auth/refresh/`, `GET /api/auth/me/`
- `GET/DELETE /api/auth/users/`, `/api/auth/users/<id>/` — **Manager only**
- `/api/clients/`, `/api/targets/` — shared, any authenticated user
- `/api/daily/`, `/api/seo/`, `/api/tasks/` — owner-scoped for Marketers, all-visible for Managers

## Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Runs at http://localhost:3000 and redirects to `/login`. Reads the API
base URL from `NEXT_PUBLIC_API_URL` in `frontend/.env.local` (defaults to
`http://127.0.0.1:8000`). Brand colors (`#1c1e54` primary navy, `#cc9b6f`
accent gold) and the Kreativefolio logo live in
`frontend/src/app/globals.css` / `frontend/public/logo.png`.

## Deploying to a subdomain

See [DEPLOYMENT.md](DEPLOYMENT.md) — the frontend builds to a static
site (`npm run build` → `frontend/out/`, no Node.js server needed to
host it) and the backend runs as a standard Django WSGI app
(`backend/passenger_wsgi.py` is ready for cPanel's "Setup Python App").

## Notes

- CORS is enabled on the backend for `http://localhost:3000` via
  `django-cors-headers` (`CORS_ALLOWED_ORIGINS` in `backend/.env`).
- JWT access/refresh tokens are kept in `localStorage` on the frontend
  (`frontend/src/lib/api.ts`), with automatic refresh-on-401.
- API responses set `Cache-Control: no-store` (`backend/config/middleware.py`)
  so the browser never serves stale JSON for this frequently-changing data.
- Add new Django apps under `backend/`, register them in
  `backend/config/settings.py` `INSTALLED_APPS`, and wire their URLs into
  `backend/config/urls.py`.
