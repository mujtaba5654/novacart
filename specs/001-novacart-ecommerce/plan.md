# Implementation Plan: NovaCart E-Commerce Website

**Branch**: `001-novacart-ecommerce` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-novacart-ecommerce/spec.md`

**Note**: This template is filled in by the `/sp.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

NovaCart is a single, practical full-stack web application for a student project. It delivers a
complete browse-to-checkout storefront (homepage, product listing with search/category filter,
product detail, cart, checkout), customer accounts (signup/login/logout), and an admin area for
product and order management. The design is clean, responsive, and uses a minimal dependency set to
stay manageable while satisfying the feature spec and project constitution.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 20+ LTS  
**Primary Dependencies**: Next.js (App Router), React, Tailwind CSS, Prisma, bcryptjs  
**Storage**: SQLite via Prisma; browser session storage for cart  
**Testing**: Vitest (unit/logic), Playwright (critical smoke flows), manual responsive checklist  
**Target Platform**: Modern web browsers on desktop, tablet, and mobile  
**Project Type**: single (full-stack web application)  
**Performance Goals**: <2s local page load; immediate cart total updates; support up to 100 products  
**Constraints**: No real payment gateway; no tax/shipping engine; single currency (USD); secrets in
`.env` only; admin account seeded at setup  
**Scale/Scope**: Student demo: ~8 views, <100 products, <1000 orders/users, one admin

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Spec-Driven Delivery (NON-NEGOTIABLE) | PASS | Work follows spec -> plan -> tasks -> implementation. |
| II | Smallest Viable Change | PASS | Single full-stack app; no unrelated refactors (greenfield). |
| III | Verifiable Acceptance | PASS | Acceptance criteria mapped to tests/checks in contracts & quickstart. |
| IV | Source of Truth & No Invention | PASS | Data from Prisma/SQLite; server validates cart/price at checkout. |
| V | Traceability & Decision Records | PASS | PHR recorded; no architectural ADR required at this scope. |
| VI | Clarity & Simplicity | PASS | Single stack, minimal dependencies; complexity justified if changed. |

**Gate result**: PASS (pre-research and post-design re-check). No unjustified violations.

## Research & Design Artifacts

- `research.md` — decisions/rationale/alternatives for stack, cart, auth, checkout, testing.
- `data-model.md` — entities, validation rules, relationships, state transitions.
- `contracts/products.md`, `contracts/auth.md`, `contracts/checkout.md`,
  `contracts/admin-products.md` — REST contracts mapped to functional requirements.
- `quickstart.md` — local setup, seed, verification flows, responsive checks.

## Project Structure

### Documentation (this feature)

```text
specs/001-novacart-ecommerce/
├── plan.md              # This file (/sp.plan command output)
├── research.md          # Phase 0 output (/sp.plan command)
├── data-model.md        # Phase 1 output (/sp.plan command)
├── quickstart.md        # Phase 1 output (/sp.plan command)
├── contracts/           # Phase 1 output (/sp.plan command)
│   ├── products.md
│   ├── auth.md
│   ├── checkout.md
│   └── admin-products.md
└── tasks.md             # Phase 2 output (/sp.tasks command - NOT created by /sp.plan)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── page.tsx                     # Homepage (P1)
│   ├── products/page.tsx            # Listing + search/filter (P1)
│   ├── products/[slug]/page.tsx     # Product detail (P1)
│   ├── cart/page.tsx                # Cart (P1)
│   ├── checkout/page.tsx            # Checkout (P1)
│   ├── login/page.tsx               # Login (P2)
│   ├── signup/page.tsx              # Signup (P2)
│   ├── admin/page.tsx               # Admin dashboard shell (P3)
│   ├── admin/products/page.tsx      # Product management (P3)
│   ├── admin/orders/page.tsx        # Order management (P3)
│   └── api/                         # Route handlers per contracts/
├── components/
│   ├── layout/ (Header, Footer, Nav)
│   ├── products/ (ProductCard, ProductGrid, Filters)
│   ├── cart/ (CartItemRow, CartSummary)
│   ├── forms/ (LoginForm, SignupForm, CheckoutForm)
│   └── ui/ (Button, Input, EmptyState, ErrorState)
├── lib/
│   ├── auth.ts                      # Session helpers, role checks
│   ├── cart.ts                      # Cart storage + totals helpers
│   ├── validation.ts                # Form/input validators
│   ├── orders.ts                    # Pricing/total calculation
│   └── db.ts                        # Prisma client
├── server/
│   ├── services/ (product.service.ts, order.service.ts, user.service.ts)
│   └── repositories/ (prisma implementations)
└── styles/ (globals.css via Tailwind)

prisma/
├── schema.prisma
└── seed.ts

tests/
├── unit/ (cart totals, validation, order totals)
└── e2e/ (browse-to-checkout, admin product create smoke)

.env.example
```

**Structure Decision**: Single Next.js App Router project. Root `src/app` contains pages and API
route handlers; `src/components` holds reusable UI; `src/lib` and `src/server` hold pure helpers and
data access; `prisma/` holds schema/seed; `tests/` holds unit/e2e checks. This keeps one deployable
unit and mirrors the contracts without introducing a separate frontend/backend repo.

## Implementation Phases (for `/sp.tasks`)

1. **Setup**: Initialize Next.js + TypeScript + Tailwind + Prisma + env files; define schema and
   seed data.
2. **Foundational**: Prisma client/session/auth helpers, validation helpers, shared layout/nav,
   cart storage primitives, UI base components.
3. **US1 (P1) Browse-to-Purchase**: product list/search/filter, product detail, cart add/update,
   checkout form + order creation/confirmation, empty/error states.
4. **US2 (P2) Accounts**: signup, login/logout, duplicate/invalid handling, nav auth state.
5. **US3 (P3) Admin**: product CRUD, order list/detail/status update, admin guard.
6. **Polish/Cross-Cutting**: responsive pass, accessibility/UX polish, smoke tests, quickstart
   verification, docs updates.

## Complexity Tracking

> Fill ONLY if Constitution Check has violations that must be justified.

None. No constitution violations identified.
