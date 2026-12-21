# Deployment & Database Migration Plan (proposal — not applied)

**Feature**: 002-advanced-admin-panel · **Governed by**: [ADR-004](../../history/adr/ADR-004-deployment-and-data-persistence-strategy.md)
**Status**: Approved 2026-12-21 and recorded in [ADR-005](../../history/adr/ADR-005-postgresql-on-neon-for-vercel.md). Phases A (code) and B (local checks) are implemented on branch `003-postgres-deployment`. Phases C and D are the owner's Vercel/Neon steps in [`vercel-deployment-guide.md`](vercel-deployment-guide.md).
Phase B results (2026-12-21, local throwaway PostgreSQL via `embedded-postgres`):
- `prisma migrate deploy` applied the baseline.
- `prisma migrate diff` found no drift against the schema.
- The seed succeeded.
- `npx tsc --noEmit` is clean, unit tests pass 47/47, lint has 0 errors, and the production build passes.
- Playwright e2e passed 20/20 on two runs against `next start`.
- Storefront search returned the same product for `aurora`, `AURORA` and `Aurora`.

The original proposal follows. ADR-004 keeps the provider switch out of feature 002; this document is the
"separate migration plan and verification pass" that ADR-004 and `quickstart.md` §7 require.

## 1. Current state (verified 2026-12-21)

- `prisma/schema.prisma`: `provider = "sqlite"`, `url = env("DATABASE_URL")`.
- Two migrations, both SQLite-specific: `20261218155329_init` and `20261219113610_add_advanced_admin`
  (`PRAGMA foreign_keys`, `RedefineTables`, SQLite `DATETIME`). They **cannot be replayed on PostgreSQL**.
- `migration_lock.toml` pins `provider = "sqlite"`.
- Role, order status, review status and coupon type are `String` columns validated in code (no Prisma
  enums), so they port to PostgreSQL without type changes.
- No raw SQL (`$queryRaw`/`$executeRaw`) anywhere; all access goes through Prisma.
- `src/lib/db.ts` already uses a global PrismaClient singleton (good for serverless).
- **Behavior difference to fix**: 15 `contains:` filters in `src/server/repositories/*` and
  `src/server/services/admin-order.service.ts` rely on SQLite `LIKE` being case-insensitive for ASCII.
  On PostgreSQL they become case-sensitive (admin search for "aurora" would miss "Aurora").

## 2. Recommended hosted database

**Recommendation: managed PostgreSQL from the Vercel Marketplace — Neon (first choice) or Prisma Postgres.**

| Option | Fit | Notes |
|---|---|---|
| **Neon Postgres** (Vercel Marketplace) | Best | Vercel's own Postgres product was moved to Neon; native Vercel integration injects env vars; pooled + direct connection strings; standard Prisma `postgresql` provider and `prisma migrate deploy` work unchanged. Preview-deployment branching needs Neon's separate Previews integration. |
| **Prisma Postgres** (Vercel Marketplace) | Good | Built-in pooling, first-party Prisma tooling. Check the current Prisma docs for the recommended client/driver setup at implementation time. |
| Supabase Postgres | Good | Also standard PostgreSQL; brings auth/storage features NovaCart does not need. |
| Turso / libSQL (keeps SQLite dialect) | Not recommended now | Prisma 5 needs a preview driver adapter and `prisma migrate` cannot apply migrations to Turso directly, so it adds risk instead of removing it. |
| SQLite file on Vercel | **Rejected** | Ephemeral, per-instance filesystem: data is lost and not shared between instances (ADR-004). |

Why PostgreSQL: it's the most widely supported Prisma provider and its migrations are first-class
(`migrate deploy`). Both Marketplace options provision it in a few clicks and keep secrets in Vercel
environment settings.

## 3. Migration plan (to execute only after approval)

### Phase A — Prepare on a branch (no production impact)
1. Create a branch, e.g. `003-postgres-deployment`, plus a short ADR-005 recording the provider
   choice (ADR-004 explicitly defers it to a separate decision).
2. Provision a **development** Neon database (separate from production). Put its URLs only in a
   local, git-ignored `.env`.
3. Change the datasource:
   ```prisma
   datasource db {
     provider  = "postgresql"
     url       = env("DATABASE_URL")   // pooled connection string (runtime)
     directUrl = env("DIRECT_URL")     // direct connection string (migrations)
   }
   ```
   Confirm the current pooled/direct guidance in the Neon and Prisma docs when doing this.
4. Keep the SQLite history for reference: move `prisma/migrations` to `prisma/migrations-sqlite/`
   (archived, not deleted), then create a fresh PostgreSQL baseline with
   `npx prisma migrate dev --name postgres_baseline`. This makes `migration_lock.toml` say `postgresql`.
5. Make search case-insensitive: add `mode: "insensitive"` to the 15 `contains:` filters (Prisma
   supports this on PostgreSQL). Add unit tests for case-insensitive admin search.
6. Local dev: either use the dev Neon database, or run PostgreSQL locally with Docker. Update
   `.env.example`, `README.md` and `quickstart.md`.

### Phase B — Verify
7. `npx prisma migrate reset` against the dev database (re-applies baseline and seed), then run
   `npx tsc --noEmit`, `npm test`, `npm run lint`, `npm run build`, and `npm run test:e2e` against it.
8. Concurrency spot-checks that SQLite hid: two simultaneous checkouts for the last unit of stock
   (exactly one succeeds), and a coupon with `usageLimit = 1` (exactly one use). The code already uses
   conditional `updateMany` inside transactions, but this confirms it on PostgreSQL.

### Phase C — Data migration (only if existing local data must be kept)
9. The local SQLite data is demo/test data and can normally be re-created with `npm run db:seed`
   (recommended). If you do want to keep records, export them with a one-off Prisma script (read from
   SQLite, write to PostgreSQL in FK order: Category → User → Product → Order → OrderItem →
   OrderStatusHistory → InventoryAdjustment → Coupon → ProductReview), then compare row counts.

### Phase D — Vercel deployment (requires your approval at each step)
10. Create a separate **production** Neon database through the Vercel Marketplace integration.
11. In Vercel project settings set `DATABASE_URL`, `DIRECT_URL`, a new random `SESSION_SECRET`, and
    production `SEED_ADMIN_*` values. Set `SEED_DEMO_MANAGERS="false"`.
12. Apply migrations against production with `prisma migrate deploy` (as a build step or a manual
    one-off command). Never use `migrate dev` or `migrate reset` against production.
13. Seed once, only to create the first Super Admin, then rotate the admin password from the app.
14. Deploy a preview, smoke-test with the quickstart RBAC and workflow checklist, then promote.

### Rollback
- Code: revert the provider branch; SQLite local development is unaffected because the archived
  SQLite migrations and `dev.db` are untouched.
- Production: Neon point-in-time restore/branching; redeploy the previous Vercel deployment.

## 4. Decisions needed from the owner

1. Approve PostgreSQL and the provider (Neon recommended, or Prisma Postgres).
2. Local dev on PostgreSQL (Docker or a dev Neon database), or SQLite locally with PostgreSQL only in
   hosted environments. Not recommended: the providers would differ and migrations could not be shared.
3. Re-seed or migrate the existing local data (re-seed recommended).
4. Approve creating ADR-005 and branch `003-postgres-deployment`.
