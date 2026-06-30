# GRS — All Locations (Geo Ranking System)

Functional v1 of the **All Locations** screen for Authority Solutions' Geo
Ranking System: a data-connected, authenticated internal dashboard built from a
Claude Design export.

**Stack (pinned):** Next.js 15 (App Router) · Supabase (Postgres + Auth) ·
Drizzle ORM · Vercel · TypeScript (strict).

## What it does

- Locations table reads live rows from Supabase (typed Drizzle query).
- "Add Location" modal writes a new row (RLS-enforced) — table updates immediately.
- Supabase email/password auth; dashboard routes protected by middleware; sign-out works.
- Row-Level Security: a user sees/inserts locations only for workspaces they belong to.

## Quick start

```bash
cp .env.local.example .env.local   # fill with a THROWAWAY Supabase project's keys
npm install
npm run db:migrate                 # tables + RLS
npm run db:seed                    # Authority Solutions + 6 sample locations
npm run dev                        # http://localhost:3000
# sign up in the app, then:
tsx server/db/grant-membership.ts you@example.com "Authority Solutions"
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` / `start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run lint` | ESLint (next + no-console) |
| `npm run db:generate` | Regenerate SQL from `server/db/schema.ts` (Drizzle Kit) |
| `npm run db:migrate` | Apply `server/db/init.sql` (schema + RLS) |
| `npm run db:seed` | Seed workspace + 6 locations |

## Deploy (Vercel)

1. Push this repo to GitHub (done).
2. Import into Vercel.
3. Set env vars (same four as `.env.local`) in Project → Settings → Environment Variables.
4. Deploy. Run `db:migrate` + `db:seed` against the same Supabase project once.

See [`DECISIONS.md`](./DECISIONS.md) for architecture, the RLS policy + how it
was verified, trade-offs, and AI usage.

> Sample data only — no real consultant client names. Uses a throwaway Supabase
> project; secrets live in env vars, never in the repo.
