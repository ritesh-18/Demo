# Expense Tracker

A full-stack expense tracker with a React frontend, Express backend, and Supabase database.

## Folder Layout

```text
Expense Tracker/
  backend/
  frontend/
```

## Supabase Setup

1. Create a Supabase project.
2. Open the SQL editor.
3. Run the SQL in `backend/schema.sql`.
4. Copy your project URL and service role key.

## Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Set these values in `backend/.env`:

```env
PORT=5000
FRONTEND_ORIGIN=http://localhost:5173
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

API endpoints:

- `GET /expenses?category=Food%20%26%20Dining&sort=date_desc`
- `POST /expenses`
- `GET /health`

`POST /expenses` requires:

```json
{
  "amount": "125.50",
  "category": "Food & Dining",
  "description": "Lunch",
  "date": "2026-04-30",
  "idempotencyKey": "client-generated-uuid"
}
```

## Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Set this value in `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000
```

The frontend intentionally reads the API URL from `VITE_API_BASE_URL`; there is no hardcoded API origin and no proxy configuration.

## Next.js Version

A standalone Next.js version is also available in `nextjs-app/`.

It contains both the frontend and backend API routes inside one Next.js app:

- UI: `nextjs-app/app/page.jsx`
- API: `nextjs-app/app/api/expenses/route.js`

See `nextjs-app/README.md` for setup.
