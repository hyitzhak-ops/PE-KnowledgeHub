# PE KnowledgeHub

A sleek, real-time knowledge & demo board for the PE team. Anyone with the link can **add** a session; **edit** and **delete** are restricted to admins via a password gate. Updates broadcast instantly to every open tab over Supabase Realtime.

**Live app:** [pe-knowledge-hub.vercel.app](https://pe-knowledge-hub.vercel.app)

Built with **Vite + React + TypeScript**, **Tailwind CSS**, **Lucide React** icons, and **`@supabase/supabase-js`**.

---

## Features

- **Add sessions (everyone)** — presenter, date, session type, and topic via a glassmorphism form
- **Edit & delete (admin only)** — full row editing including recording links, protected by `VITE_ADMIN_PASSWORD`
- **Real-time feed** — new, updated, and deleted sessions appear instantly on all clients
- **Session types** — Demo, Knowledge Transfer, Consultation, Brainstorming (color-coded badges)
- **Recording links** — watch button when a link exists; admins can add or change links in edit mode
- **Mock fallback** — runs locally without Supabase (sample data + in-memory pub/sub)

---

## Permissions model

| Action | Who can do it |
| --- | --- |
| View sessions | Everyone |
| Add a new session | Everyone |
| Edit an existing session | Admin (password required) |
| Delete a session | Admin (password required) |
| Add / change recording link | Admin (via edit mode) |

Admin access is unlocked through **Admin login** in the header. The password is checked against `VITE_ADMIN_PASSWORD` in your environment. The session lasts ~8 hours in the browser (`sessionStorage`).

> **Note:** Edit/delete protection is enforced in the UI. The Supabase RLS policies allow writes at the database level so admin actions work without Supabase Auth. For a fully locked-down internal deployment, keep the app URL private.

---

## Quick start

```bash
git clone https://github.com/hyitzhak-ops/PE-KnowledgeHub.git
cd PE-KnowledgeHub
npm install
cp .env.example .env.local   # fill in values (see below)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

If `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are missing, the app uses an in-memory mock store. A **MOCK** pill appears in the header so you know data is not persisted.

---

## Environment variables

Copy [`.env.example`](./.env.example) to `.env.local` and fill in:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Yes (prod) | Supabase project URL — **Project Settings → API** |
| `VITE_SUPABASE_ANON_KEY` | Yes (prod) | Supabase anon/public key |
| `VITE_ADMIN_PASSWORD` | Yes (prod) | Password for **Admin login** (edit/delete) |

Restart the dev server after changing env vars:

```bash
npm run dev
```

For **Vercel** (or any host), add the same variables under **Settings → Environment Variables**, then redeploy.

`.env.local` is gitignored and must never be committed.

---

## Supabase setup

### 1 · Create the table and policies

In the Supabase **SQL Editor**, run [`supabase/schema.sql`](./supabase/schema.sql). It:

- Creates the `sessions` table
- Enables RLS (read + insert + update + delete)
- Adds the table to the `supabase_realtime` publication

### 2 · Update policies (existing projects)

If you already ran an older schema, run [`supabase/admin_rls.sql`](./supabase/admin_rls.sql) to align permissions with the current app (everyone can insert; update/delete allowed at DB level, gated in UI).

### 3 · Connect the app

```bash
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_ADMIN_PASSWORD=your-secret-password
```

Restart `npm run dev`. The header should show **Real-time on** with no MOCK pill.

---

## Admin login

1. Click **Admin login** in the header
2. Enter the password from `VITE_ADMIN_PASSWORD`
3. **Admin mode** badge appears — Edit and Delete buttons show on session cards
4. Click **Log out** to end the admin session

If login fails with *"Admin password is not configured"*, set `VITE_ADMIN_PASSWORD` in `.env.local` (or Vercel env vars) and restart/redeploy.

---

## Deploy to Vercel

1. Import the repo: [github.com/hyitzhak-ops/PE-KnowledgeHub](https://github.com/hyitzhak-ops/PE-KnowledgeHub)
2. Framework preset: **Vite**
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_ADMIN_PASSWORD`
4. Deploy

Build command: `npm run build`  
Output directory: `dist`

---

## Project structure

```
src/
├── App.tsx                      ← shell: header + form + feed
├── main.tsx                     ← AdminAuthProvider wrapper
├── index.css                    ← Tailwind + glassmorphism base
├── components/
│   ├── Header.tsx               ← title, live badge, session count, admin controls
│   ├── AdminLogin.tsx           ← admin login modal (portal) + controls
│   ├── SessionForm.tsx          ← add-session form (presenter / date / type / topic)
│   ├── SessionFeed.tsx          ← date-grouped feed with skeleton + empty states
│   ├── SessionCard.tsx          ← session row; edit/delete for admins
│   └── ui/                      ← Button, Field (Input/Select), Badge
├── contexts/
│   └── AdminAuthContext.tsx     ← password-based admin session
├── hooks/
│   └── useSessions.ts           ← load, insert, update, delete, realtime
├── lib/
│   ├── supabase.ts              ← Supabase client + mock detection
│   ├── mockStore.ts             ← in-memory store with pub/sub
│   ├── sessionValidation.ts     ← shared field validation
│   └── utils.ts                 ← cn(), dates, type colors, initials
└── types/
    └── session.ts
supabase/
├── schema.sql                   ← full schema + RLS + realtime
├── admin_rls.sql                ← policy migration for existing projects
└── add_delete_policy.sql        ← legacy helper (superseded by admin_rls.sql)
```

---

## Data model

Table: `public.sessions`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | `default gen_random_uuid()` |
| `created_at` | `timestamptz` | `default now()` |
| `presenter_name` | `text` | Who is presenting |
| `session_date` | `date` | When the session takes place |
| `session_type` | `text` | `Demo` · `Knowledge Transfer` · `Consultation` · `Brainstorming` |
| `topic` | `text` | Session title |
| `recording_url` | `text` null | Optional link; editable by admin |

---

## Real-time behaviour

`useSessions.ts` subscribes to `postgres_changes` on `public.sessions`:

| Event | Behaviour |
| --- | --- |
| **INSERT** | Prepended to the feed (new cards animate in) |
| **UPDATE** | Row replaced in place |
| **DELETE** | Row removed from the feed |

When the mock store is active, the same fan-out happens through a small pub/sub so you can test the UX without Supabase.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Type-check + production build → `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Type-check only (`tsc --noEmit`) |

---

## Tech stack

- [Vite](https://vitejs.dev/) + [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) — glassmorphism, gradients, dark theme
- [Lucide React](https://lucide.dev/) — icons
- [Supabase](https://supabase.com/) — PostgreSQL, Realtime, RLS

---

## License

Internal PE team tool. Use and share within the team.
