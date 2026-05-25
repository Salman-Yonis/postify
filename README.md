# Postify

Full-stack blog app: **React (Vite)** + **Node/Express** + **Supabase (PostgreSQL)** + **JWT**.

- **Home** — published blogs
- **Admin** — login + full CRUD (create, read, update, delete)

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the script in `backend/supabase/schema.sql`.
3. In **Project Settings → API**, copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role** → **Reveal** → copy the long JWT (`eyJ...`) → `SUPABASE_SERVICE_ROLE_KEY`

> Do **not** use the `anon` or `publishable` key in the backend — seed and CRUD will fail with RLS errors.

If seed fails with `row-level security policy`, run `backend/supabase/fix-rls.sql` in the SQL Editor, then fix your `.env` key.

## 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with Supabase URL, service role key, JWT_SECRET
npm install
npm run seed
npm run dev
```

API: `http://localhost:5000`

Default admin (after seed): `admin@postify.com` / `admin123`

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173` (proxies `/api` to the backend)

## API overview

| Route | Auth | Description |
|-------|------|-------------|
| `GET /api/blogs/public` | — | Published blogs |
| `GET /api/blogs/public/:id` | — | Single published blog |
| `POST /api/auth/login` | — | Admin JWT |
| `GET /api/blogs` | JWT | All blogs (admin) |
| `POST /api/blogs` | JWT | Create |
| `PUT /api/blogs/:id` | JWT | Update |
| `DELETE /api/blogs/:id` | JWT | Delete |
