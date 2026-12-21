# Implementation Plan: Advanced Admin Panel

**Branch**: `002-advanced-admin-panel` | **Date**: 2026-12-19 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-advanced-admin-panel/spec.md`

**Note**: This template is filled in by the `/sp.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Upgrade the existing NovaCart app in place with an advanced, role-based admin area while preserving all current customer-facing routes and data. The design extends the current Next.js App Router + Prisma single-app architecture (SQLite locally; a persistent hosted database via `DATABASE_URL` for production/Vercel): additive schema changes, a central server-side permission matrix, thin Prisma-backed admin services/repositories, new admin pages under `src/app/admin`, REST route handlers under `src/app/api/admin`, and focused unit/Playwright coverage. No storefront rebuild, database-provider switch, or new runtime dependency is planned.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 20+ LTS
**Primary Dependencies**: Next.js 14 App Router, React 18, Tailwind CSS 3, Prisma 5, bcryptjs (existing only)
**Storage**: SQLite via Prisma for local/dev; additive Prisma migrations; production/Vercel deployment MUST use a persistent hosted database via `DATABASE_URL` (never a serverless local SQLite file); provider-specific switch (for example, PostgreSQL) is a separate deployment follow-up, not a code change in this feature
**Testing**: Vitest (unit logic: RBAC, validation, pricing/history/analytics helpers), Playwright (RBAC/access + critical admin smoke), `npx tsc --noEmit`, `npm run lint`, `npm run build`
**Target Platform**: Modern web browsers on desktop, tablet, and mobile; Node.js server runtime
**Project Type**: single full-stack web application (existing repository structure preserved)
**Performance Goals**: admin list/search operations return within 2s for up to 1,000 records; dashboard/analytics aggregate within 2s for the same dataset; storefront regression flow unchanged
**Constraints**: Preserve storefront behavior; additive/backward-compatible data changes; no secrets in source; no real payment/refund/tax/shipping; server-side permission enforcement and same-origin/CSRF-safe admin mutations required; persistent hosted database required for production/Vercel; existing roles/data remain valid
**Scale/Scope**: one deployed app with one persistent hosted database in production; 5 user roles (4 admin + customer); ~8 product/order/customer/review/coupon admin screens; <1,000 records per list in verification scenarios

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Spec-Driven Delivery (NON-NEGOTIABLE) | PASS | Current feature follows spec -> plan -> later tasks -> implementation. |
| II | Smallest Viable Change | PASS | In-place extension of existing app; additive schema only; no storefront rebuild or unrelated refactors. |
| III | Verifiable Acceptance | PASS | Acceptance scenarios map to contracts and verification commands; error/edge paths included. |
| IV | Source of Truth & No Invention | PASS | Design grounded in inspected real files (`src/lib/auth.ts`, `src/server/guards.ts`, schema/services/routes); secrets via env; no invented external APIs. |
| V | Traceability & Decision Records | PASS | PHRs and ADR-001–ADR-004 are recorded and reviewed; hosted DB provider switch is explicitly deferred per ADR-004, not silently invented. |
| VI | Clarity & Simplicity | PASS | Reuse existing stack/components/services; no new library; permission logic centralized. |

**Gate result**: PASS (pre-research and post-design re-check). No unjustified violations.

## Research & Design Artifacts

- `research.md` — decisions/rationale/alternatives for RBAC, schema migration, DB/deployment, validation, auditing, analytics, coupons, reviews, testing.
- `data-model.md` — additive entities, fields, validation rules, relationships, role matrix, state transitions.
- `contracts/*.md` — REST contracts for advanced admin APIs mapped to functional requirements.
- `quickstart.md` — setup/migration/seed, verification flows, responsive checks, deployment notes.

## Accepted Architecture Decisions

- [ADR-001](../../history/adr/ADR-001-in-place-additive-admin-extension.md): in-place additive extension of the existing single app.
- [ADR-002](../../history/adr/ADR-002-role-based-admin-access-control.md): centralized server-enforced RBAC on the existing signed session.
- [ADR-003](../../history/adr/ADR-003-transactional-audit-and-historical-snapshots.md): transactional audit records and immutable historical snapshots.
- [ADR-004](../../history/adr/ADR-004-deployment-and-data-persistence-strategy.md): local SQLite stability, persistent hosted database for Vercel/production, provider switch deferred.

## Project Structure

### Documentation (this feature)

```text
specs/002-advanced-admin-panel/
├── plan.md              # This file (/sp.plan command output)
├── research.md          # Phase 0 output (/sp.plan command)
├── data-model.md        # Phase 1 output (/sp.plan command)
├── quickstart.md        # Phase 1 output (/sp.plan command)
├── contracts/           # Phase 1 output (/sp.plan command)
├── └── *.md             # REST contracts by admin domain
└── tasks.md             # Phase 2 output (/sp.tasks command - NOT created by /sp.plan)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── admin/                         # Extended pages (dashboard, products, orders, inventory,
│   │   │                              # customers, analytics, coupons, reviews, staff)
│   ├── api/
│   │   ├── admin/                     # New/extended protected route handlers by domain
│   │   ├── auth/login/route.ts        # Extended to reject inactive accounts
│   │   └── checkout/route.ts          # Optional coupon validation integration point
│   └── products/[slug]/page.tsx       # Approved reviews display (storefront-compatible)
├── components/
│   ├── admin/                         # Admin nav, stat cards, tables, filters, pagination, forms
│   ├── forms/                         # Extend existing admin product/order forms
│   └── ui/                            # Reuse Button/Input/EmptyState/ErrorState patterns
├── lib/
│   ├── auth.ts                        # Role/active checks in signed session helpers
│   ├── permissions.ts                 # Central role -> permission matrix and guards
│   ├── types.ts                       # Role/status/DTO extensions
│   ├── validation.ts                  # Product/coupon/review/inventory validation
│   └── orders.ts                      # Revenue/status transition/shared pricing helpers
└── server/
    ├── guards.ts                      # Admin permission guard (replaces single-role check)
    ├── services/                      # Dashboard, inventory, customer, analytics, coupon,
    │                                  # review, staff services (existing product/order extended)
    └── repositories/                  # Thin Prisma-backed domain data access per domain
                                       # (no database-agnostic abstraction per ADR-004)
prisma/
├── schema.prisma                      # Additive models/fields
└── seed.ts                            # Roles/stock/admin seed (backward compatible)
tests/
├── unit/                              # RBAC, validation, pricing/analytics, history helpers
└── e2e/                               # RBAC denial + admin smoke + storefront regression
```

**Structure Decision**: Keep the existing single Next.js App Router project and mirror its current `app/components/lib/server/prisma/tests` layout. Admin pages extend `src/app/admin`; APIs extend `src/app/api/admin`; shared logic lives in `src/lib` and `src/server`. Repository modules are thin Prisma query helpers, not a provider-agnostic database layer. This is the smallest compatible structure and avoids a separate frontend/backend repo (ADR-001, ADR-004).

## Implementation Phases (for `/sp.tasks`)

1. **Setup & compatibility foundation**: additive Prisma schema/seed, permissions module, auth/active-account handling, server guard, type/validation extensions; run `npx tsc --noEmit`.
2. **P1 RBAC & dashboard**: role matrix server checks, admin nav restriction, dashboard metrics/alerts, access-denied states; tests for unauthorized/role denial.
3. **P2 Products + inventory**: stock/threshold fields, product CRUD/search/filter/pagination, inventory adjust + history, low-stock alerts, deletion protection; unit + smoke tests.
4. **P3 Orders + customers**: order filters/pagination/detail/history, status transitions with actor, customer search/profile/order history; regression test for checkout.
5. **P4 Analytics + coupons + reviews**: date-range analytics, coupon CRUD/validation, review submission/moderation/public visibility; tests for totals and moderation.
6. **Polish & verification**: responsive pass, error/empty/loading states, GitHub/Vercel deployment checklist with persistent `DATABASE_URL` and deferred provider switch per ADR-004, full Vitest/Playwright/type/lint/build gates, PHR and final report.

## Complexity Tracking

None. No constitution violations identified. The hosted database provider switch is explicitly deferred outside this feature by ADR-004 and is not treated as a violation.
