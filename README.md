# Work Tracker Digital

Monorepo with a Next.js frontend and a Django REST Framework backend.

```
.
├── backend/    Django + Django REST Framework API
└── frontend/   Next.js (TypeScript, App Router, Tailwind)
```

## Backend (Django)

```bash
cd backend
python -m venv venv
source venv/Scripts/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # adjust values if needed
python manage.py migrate
python manage.py createsuperuser  # optional
python manage.py runserver
```

Runs at http://127.0.0.1:8000. Health check: `GET /api/health/`.

## Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Runs at http://localhost:3000. Reads the API base URL from `NEXT_PUBLIC_API_URL`
in `frontend/.env.local` (defaults to `http://127.0.0.1:8000`).

## Notes

- CORS is enabled on the backend for `http://localhost:3000` via
  `django-cors-headers` (`CORS_ALLOWED_ORIGINS` in `backend/.env`).
- Add new Django apps under `backend/`, register them in
  `backend/config/settings.py` `INSTALLED_APPS`, and wire their URLs into
  `backend/config/urls.py`.
- The homepage (`frontend/src/app/page.tsx`) calls `/api/health/` as a
  working example of the frontend talking to the backend.
