# PE KnowledgeHub

A sleek, real-time knowledge & demo board for the PE team.
No auth, no friction — anyone with the link can post a session and update
recording links, and updates broadcast to every open tab over Supabase
Realtime.

Built with **Vite + React + TypeScript**, **Tailwind CSS**, **Lucide React**
icons, and **`@supabase/supabase-js`**.

---

## 1 · Quick start

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase keys (optional)
npm run dev
```

The app starts on http://localhost:5173.

> **Heads-up:** if `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` aren't set,
> the UI runs against an in-memory mock store with a few sample sessions so
> you can preview everything immediately. A small **MOCK** pill appears in
> the header so you know the data isn't persisted.

## 2 · Provision Supabase

1. Create a project at <https://supabase.com>.
2. Open the SQL editor and run [`supabase/schema.sql`](./supabase/schema.sql)
   — it creates the `sessions` table, RLS policies for anon read / insert /
   update, and adds the table to the `supabase_realtime` publication.
3. Copy your project URL and `anon` key from **Project Settings → API**.
4. Drop them into `.env.local`:

   ```bash
   VITE_SUPABASE_URL=https://<your-project>.supabase.co
   VITE_SUPABASE_ANON_KEY=ey...
   ```

5. Restart `npm run dev`. The header should now read **Real-time on** with
   no MOCK pill.

## 3 · Project structure

```
src/
├── App.tsx                  ← shell: header + form + feed
├── main.tsx
├── index.css                ← Tailwind + glassmorphism base
├── components/
│   ├── Header.tsx           ← title, live badge, session count
│   ├── SessionForm.tsx      ← glass card form (presenter / date / type / topic)
│   ├── SessionFeed.tsx      ← date-grouped feed with empty + skeleton states
│   ├── SessionCard.tsx      ← row card with inline recording-link editor
│   └── ui/                  ← Button, Field (Input/Select), Badge primitives
├── hooks/
│   └── useSessions.ts       ← load, insert, update, realtime subscription
├── lib/
│   ├── supabase.ts          ← client + mock-fallback detection
│   ├── mockStore.ts         ← in-memory store w/ pub-sub (mirrors realtime)
│   └── utils.ts             ← cn(), date helpers, type colors, etc.
└── types/
    └── session.ts
supabase/schema.sql          ← table + RLS + realtime publication
```

## 4 · Data model

| column           | type        | notes                                            |
| ---------------- | ----------- | ------------------------------------------------ |
| `id`             | `uuid` PK   | `default gen_random_uuid()`                      |
| `created_at`     | `timestamptz` | `default now()`                                |
| `presenter_name` | `text`      |                                                  |
| `session_date`   | `date`      | the day the session happens                      |
| `session_type`   | `text`      | one of Demo / Knowledge Transfer / Consultation / Brainstorming |
| `topic`          | `text`      | short title                                      |
| `recording_url`  | `text` null | optional, editable inline from every card        |

## 5 · Real-time behaviour

`useSessions.ts` subscribes to `postgres_changes` on `public.sessions` and
keeps local state in sync:

- **INSERT** → prepended to the feed (new cards animate in).
- **UPDATE** → replaces the row in place (recording links light up instantly).
- **DELETE** → removed from state (the schema doesn't expose a delete policy,
  but the handler is wired for completeness).

When the mock store is active, the same fan-out happens through a tiny
pub-sub so you can test the UX without Supabase.

## 6 · Scripts

| command            | does                            |
| ------------------ | ------------------------------- |
| `npm run dev`      | Vite dev server, HMR            |
| `npm run build`    | `tsc -b && vite build`          |
| `npm run preview`  | preview the production build    |
| `npm run lint`     | type-check only (`tsc --noEmit`)|
