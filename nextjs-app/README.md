# Expense Tracker Next.js Version

This folder contains the full app in Next.js:

- Frontend: `app/page.jsx`
- Backend API: `app/api/expenses/route.js`
- Supabase client: `lib/supabase.js`
- Shared category config: `constants/categories.js`

## Setup

Run the Supabase SQL from the original project:

```text
../backend/schema.sql
```

Create `.env` inside this folder:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

Install and run:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

API routes:

- `GET /api/expenses`
- `GET /api/expenses?category=Groceries&sort=date_desc`
- `POST /api/expenses`

The app keeps API origin configuration in `NEXT_PUBLIC_API_BASE_URL` instead of hardcoding it in code.
