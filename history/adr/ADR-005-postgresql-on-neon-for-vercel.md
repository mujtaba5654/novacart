# ADR-005: PostgreSQL on Neon for Vercel Deployment

> **Scope**: Document decision clusters, not individual technology choices. Group related decisions that work together (e.g., "Frontend Stack" not separate ADRs for framework, styling, deployment).

- **Status:** Accepted
- **Date:** 2026-12-21
- **Feature:** 003-postgres-deployment (follow-up to 002-advanced-admin-panel)
- **Context:** The owner wants NovaCart deployed on Vercel to demo it. ADR-004 kept SQLite locally and deferred the Prisma provider switch to a separate, approved decision. A SQLite file cannot persist on Vercel's ephemeral, per-instance filesystem. The owner approved switching to PostgreSQL as proposed in `specs/002-advanced-admin-panel/deployment-migration-plan.md`.

## Decision

- **Database engine**: PostgreSQL via Prisma's `postgresql` provider, for local development and every hosted environment, so migrations are shared.
- **Provider**: Neon managed PostgreSQL, created through the Vercel Marketplace integration.
- **Connections**: `DATABASE_URL` is the pooled connection the app uses at runtime. `DATABASE_URL_UNPOOLED` is the direct connection set as Prisma `directUrl` for migrations. The Neon integration sets both.
- **Migrations**: start a fresh PostgreSQL baseline (`prisma/migrations/20261221000000_postgres_baseline`) generated from the unchanged schema. Archive the SQLite migrations in `prisma/migrations-sqlite/`; do not delete them.
- **Deploy pipeline**: a `vercel-build` script runs `prisma generate && prisma migrate deploy && next build`. `postinstall` runs `prisma generate`. Seeding is a manual, one-off step.
- **Behavior parity**: admin search filters use `mode: "insensitive"` so search keeps the case-insensitive behavior SQLite had.
- **Data**: local SQLite data is demo data and is not migrated. Hosted databases are seeded with `npm run db:seed`.

## Consequences

### Positive

- Hosted data persists and is shared across serverless instances.
- One engine everywhere: the same migrations run locally, in previews and in production.
- No schema or data-model changes; String-backed roles and statuses port unchanged.
- Uses the standard Prisma provider and `migrate deploy`, with no preview features or driver adapters.

### Negative

- Local development needs a PostgreSQL database (for example a separate Neon dev branch or database); the zero-setup SQLite file no longer works on this branch.
- Checking out older branches (001/002) requires `npx prisma generate` again, because the generated client is provider-specific.
- `prisma migrate deploy` runs on every Vercel build, including previews, against whichever `DATABASE_URL` that environment has. Preview and production should use different databases.
- E2E tests write data, so they must target a disposable database, never production.

## Alternatives Considered

- **Keep SQLite on Vercel**: data loss on every deployment and instance. Rejected (ADR-004).
- **Turso/libSQL (SQLite dialect)**: needs a preview driver adapter in Prisma 5, and `prisma migrate` cannot apply migrations to it directly. Rejected as higher risk.
- **Prisma Postgres**: a valid alternative with built-in pooling; Neon was chosen because Vercel's former Postgres product moved to Neon and its native integration sets the environment variables automatically.
- **SQLite locally, PostgreSQL only when hosted**: different providers cannot share one migration history. Rejected.

## References

- Feature Plan: `specs/002-advanced-admin-panel/deployment-migration-plan.md`
- Related ADRs: ADR-004 (deferred this decision)
- Quickstart: `specs/002-advanced-admin-panel/quickstart.md`
