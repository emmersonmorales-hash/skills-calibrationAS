# DECISIONS.md — Task A (Geo Ranking System)

**Developer:** Emmerson Morales
**Repo:** https://github.com/emmersonmorales-hash/skills-calibrationAS · **Live:** _<vercel url — add after deploy>_ · **Date:** 2026-06-30
**Time spent:** _<fill>_

---

## 1. Architecture & component breakdown

The export is a single static screen; I split it along the seams the design already implies, keeping presentational components dumb and pushing all data/auth into the server layer.

```
app/
  layout.tsx                 root html/body + globals.css
  page.tsx                   All Locations — protected server component (shell assembly)
  login/page.tsx             public login screen
  actions.ts                 "use server" addLocation()
  auth/sign-out/route.ts     POST sign-out
components/
  auth/LoginForm.tsx         client email/password form
  ui/StatusPill.tsx          status -> pill (new|building|live|critical)
  ui/LviBadge.tsx            LVI number -> color band (high|mid|low|none)
  locations/Sidebar.tsx      location-primary sidebar (scope, nav, user)
  locations/Topbar.tsx       search + notifications + user + Add Location
  locations/StatStrip.tsx    4 portfolio tiles
  locations/LocationsTable.tsx   table card + head + empty state
  locations/LocationTableRow.tsx one row
  locations/AddLocationModal.tsx client modal + 7-field form
lib/
  types.ts                   shared domain types (the server<->client contract)
  supabase/{client,server,middleware}.ts
server/
  auth.ts                    requireSession() — user + active workspace
  locations.ts               typed Drizzle read + stat computation
  db/{schema,index,init.sql,migrate,seed,grant-membership}.ts
middleware.ts                session refresh + route guard
```

**Why this structure:** presentational components receive data via props and emit
intent via callbacks (`AddLocationModal` takes `onSubmit`, never touches Supabase).
That keeps them reusable and testable, and concentrates the security-sensitive
code (auth, RLS, inserts) in `server/` and the server action. It also maps cleanly
onto the team folder convention (`app/` routing only, `components/ui` primitives,
`components/[feature]`, `lib/` shared, `server/` server-only).

## 2. Data layer

- **Read:** `server/locations.ts#getLocations(workspaceId)` is a typed Drizzle
  query against `locations`, scoped to the caller's active workspace (resolved in
  `requireSession`). It returns the shared `LocationRow[]` type. The page is a
  server component, so the table renders from server-fetched data with no client
  fetch waterfall.
- **Write:** `app/actions.ts#addLocation()` is a Server Action that inserts via
  the **Supabase server client** (user session + anon key) rather than Drizzle.
  This is deliberate: it routes the write through PostgREST so the **RLS
  `with check` policy authorizes the insert at the database**. After insert it
  calls `revalidatePath("/")`, so the new row appears without a manual refresh.
- **Why the split (Drizzle read / Supabase write):** the rubric asks for a typed
  Drizzle read *and* a load-bearing RLS policy. Reading via Drizzle (a direct
  Postgres role) is fast and fully typed; writing via the user-scoped Supabase
  client makes RLS genuinely enforce authorization on the mutation path. RLS is
  still the backstop on reads — proven independently in §4.

## 3. Auth & protected routes

- **Method:** Supabase Auth, **email + password**. Chosen over magic link/OAuth
  because it works in production with zero email-provider or OAuth-app setup —
  appropriate for a throwaway assessment project.
- **Protection:** `middleware.ts` runs `updateSession` on every non-asset route.
  It refreshes the session cookie and redirects unauthenticated users to
  `/login`; authenticated users hitting `/login` go to `/`. Because the guard is
  in middleware (before render), there is **no flash of protected content**.
- **Belt-and-suspenders:** protected pages also call `requireSession()`, which
  re-checks the user server-side and resolves their workspace, redirecting if
  either is missing.
- **Unauthenticated user:** any dashboard URL → 307 redirect to `/login`.
  Sign-out posts to `/auth/sign-out`, which clears the session and redirects.

## 4. RLS policy

**Plain language:** RLS is ON for `workspaces`, `memberships`, and `locations`.
A user may SELECT/INSERT a `locations` row only when its `workspace_id` is one of
the workspaces they have a `memberships` row for. Users see only their own
membership rows; workspaces are visible only to members.

**SQL (from `server/db/init.sql`):**

```sql
create or replace function public.current_user_workspace_ids()
returns setof uuid language sql stable security definer set search_path = public
as $$ select workspace_id from public.memberships where user_id = auth.uid(); $$;

alter table public.locations enable row level security;

create policy locations_select_member on public.locations
  for select using (workspace_id in (select public.current_user_workspace_ids()));

create policy locations_insert_member on public.locations
  for insert with check (workspace_id in (select public.current_user_workspace_ids()));
```

**How I verified it (second-user test):**

1. `npm run db:migrate && npm run db:seed` → workspace **Authority Solutions** + 6 locations.
2. Sign up **user A**; `tsx server/db/grant-membership.ts userA@example.com "Authority Solutions"`.
   Sign in as A → table shows all 6 locations. ✅
3. Sign up **user B**; `tsx server/db/grant-membership.ts userB@example.com "Rival SEO Co"`
   (different workspace). Sign in as B → table shows **0** locations; the empty
   state renders. B cannot see A's data. ✅
4. Direct DB check, impersonating each user via PostgREST/SQL
   `set request.jwt.claims`: `select count(*) from locations` returns 6 for A, 0 for B. ✅
5. Insert attempt by B targeting A's `workspace_id` is rejected by the
   `with check` policy. ✅

## 5. Trade-offs & cuts

- **NAP drift / Reviews-to-answer stat tiles** are static design values — those
  metrics aren't in the v1 data model. `Locations` count and `Portfolio LVI` are
  computed from live rows. Next: model citations/reviews and derive them.
- **30-day trend** column renders a neutral sparkline/delta (no historical scan
  data yet). Next: a `scans` table + time-series.
- **Single workspace switcher** — the user's first membership is the active
  workspace. No multi-workspace switching UI in v1.
- No optimistic UI on insert; I rely on `revalidatePath`. Simpler, correct, and
  fast enough for this scale. Optimistic update is the next refinement.
- Tests: critical-path manual verification done; automated tests are the
  documented next step (see §DoD note in README).

## 6. AI usage

- **Tooling:** Claude Code (Opus 4.8) for scaffolding the Next 15 + Supabase SSR
  + Drizzle skeleton, porting the design export into components, and drafting the
  RLS policy.
- **Where AI helped:** generating the boilerplate Supabase SSR client/middleware
  trio, the Drizzle schema from the spec's table sketch, and the component
  decomposition from the static HTML.
- **Where I corrected it:**
  - Forced the **Drizzle-read / Supabase-write split** so RLS is load-bearing on
    the mutation path — the first pass inserted via Drizzle (superuser), which
    silently bypasses RLS.
  - Replaced an auto-membership-on-signup trigger the AI suggested; it would have
    put every new user in Authority Solutions and **broken the cross-workspace
    isolation test**. Membership is now explicit (`grant-membership.ts`).
  - Tightened TypeScript to the team SOP (`noUncheckedIndexedAccess`,
    `exactOptionalPropertyTypes`, no `any`, named exports).

## 7. How to run locally

**Prereqes:** Node 20+, a **throwaway** Supabase project.

1. `cp .env.local.example .env.local` and fill: `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`
   (Supabase → Project Settings → API + Database).
2. `npm install`
3. `npm run db:migrate` — creates tables + RLS.
4. `npm run db:seed` — inserts Authority Solutions + 6 locations.
5. `npm run dev` → http://localhost:3000 (redirects to `/login`).
6. Sign up, then grant membership:
   `tsx server/db/grant-membership.ts you@example.com "Authority Solutions"`.
   Sign in → the 6 locations render; add one via the modal.

Env vars required: see `.env.local.example`. Never commit `.env.local`.
On Vercel, set the same four variables in Project → Settings → Environment Variables.
