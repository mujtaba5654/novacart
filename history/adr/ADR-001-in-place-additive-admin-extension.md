# ADR-001: In-Place Additive Admin Extension

> **Scope**: Document decision clusters, not individual technology choices. Group related decisions that work together (e.g., "Frontend Stack" not separate ADRs for framework, styling, deployment).

- **Status:** Accepted
- **Date:** 2026-12-19
- **Feature:** 002-advanced-admin-panel
- **Context:** NovaCart already has a working single Next.js App Router storefront with Prisma/SQLite, customer flows, and a minimal `ADMIN` product/order area. The user requires a production-ready Advanced Admin Panel **without rebuilding** the customer-facing site, with backward-compatible data and no unrelated refactors. Constitution principles II (Smallest Viable Change) and IV (Source of Truth) constrain the design to the existing stack and real files.

## Decision

Extend the existing application in place as one deployable unit:

- **Application shape**: Keep the single Next.js 14 App Router + React 18 + Tailwind CSS 3 project; no separate admin frontend or backend service.
- **Code layout**: Add admin pages under `src/app/admin/`, protected REST handlers under `src/app/api/admin/`, shared logic in `src/lib/permissions.ts`, and domain services/repositories in `src/server/services/` and `src/server/repositories/`.
- **Data evolution**: Apply additive Prisma schema changes with safe defaults and non-destructive migrations; preserve existing user, product, category, order, and order-item rows.
- **UI reuse**: Extend existing Tailwind/UI patterns and components; do not introduce a new component library or runtime dependency.
- **Seeding**: Seed backward-compatible roles/stock/admin data so legacy `ADMIN` accounts continue to work as Super Admins.
- **Verification**: Reuse the existing Vitest, Playwright, TypeScript, lint, and build gates.

## Consequences

### Positive

- Smallest diff that satisfies the requirement; existing storefront routes and behavior are preserved.
- One deployment and one auth/session boundary reduce operational complexity.
- Familiar structure shortens implementation and review time.
- Additive schema defaults keep existing rows valid and storefront queries unchanged.
- Incremental story delivery is possible without a big-bang migration.

### Negative

- Admin and storefront share the same deploy/scale/hosting boundary; heavy admin reports could affect storefront resources.
- Discipline is required to keep route handlers thin and business logic in services/repositories as the admin surface grows.
- Legacy role strings remain in the data model and must be normalized consistently.
- A single app means admin-only changes still require full-app regression verification.

## Alternatives Considered

- **Separate admin SPA + API**: Cleaner isolation and independent scaling, but rebuilds boundaries, duplicates auth/session work, and violates the "do not rebuild" constraint.
- **Greenfield admin app/microservice**: Strong separation, but highest migration risk, data synchronization complexity, and unnecessary for the stated scope.
- **Modular monorepo split**: Better long-term boundaries, but adds tooling and refactor cost unrelated to the feature.
- **External admin/CMS**: Faster UI, but poor fit for NovaCart's custom order/inventory data and would introduce an external dependency.

## References

- Feature Spec: [spec.md](../../specs/002-advanced-admin-panel/spec.md)
- Implementation Plan: [plan.md](../../specs/002-advanced-admin-panel/plan.md)
- Research: [research.md](../../specs/002-advanced-admin-panel/research.md) (sections 1, 3, 10)
- Data Model: [data-model.md](../../specs/002-advanced-admin-panel/data-model.md) (section 7, Compatibility notes)
- Related ADRs: ADR-004 (deployment boundary), ADR-002 (authorization within the single app)
- Evaluator Evidence: [010-advanced-admin-panel-tasks.tasks.prompt.md](../prompts/002-advanced-admin-panel/010-advanced-admin-panel-tasks.tasks.prompt.md)
- Alignment Review: [012-adr-planning-alignment-review.misc.prompt.md](../prompts/002-advanced-admin-panel/012-adr-planning-alignment-review.misc.prompt.md)
