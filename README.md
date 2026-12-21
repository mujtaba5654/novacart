# NovaCart

A practical, responsive student e-commerce project built with Next.js 14 (App Router), TypeScript,
Tailwind CSS, Prisma, and PostgreSQL. Visitors can browse and search products, manage a cart, and place
a demo order. Registered customers can sign in and review products. Staff use a role-based
Advanced Admin Panel to run the store.

## Features

### Storefront (feature 001)

- Homepage, product listing with search/category filters, and product detail pages
- Stock-aware availability indicators ("In stock", "Low stock — N left", "Unavailable")
- Session-scoped cart with quantity updates and server-side price/stock checks at checkout
- Optional single coupon code at checkout (discount never makes the total negative)
- Customer product reviews (shown publicly only after moderator approval)
- Email/password accounts with hashed passwords
- Responsive layout for desktop, tablet, and mobile

### Advanced Admin Panel (feature 002)

- Dashboard: revenue, orders, customers, products, recent orders, 30-day sales summary, low-stock alerts
- Products: create/edit/delete with images, prices, categories, stock and low-stock threshold;
  search, filters, pagination; products with order history cannot be deleted (mark unavailable instead)
- Orders: filters, pagination, details, status transitions with full status history (actor + time)
- Customers: search/filter registered customers, profile and order history
- Inventory: set or change stock, low-stock view, per-product adjustment history (checkout writes
  a system `ORDER_PLACED` adjustment automatically)
- Analytics: revenue, order counts, daily trend and top products for a date range (cancelled orders excluded)
- Coupons: percentage (1–100%) or fixed-amount discounts, validity window, usage limit, activate/deactivate
- Reviews: approve or reject customer reviews
- Staff (Super Admin only): change staff roles and activate/deactivate accounts

### Roles and permissions

Permissions are enforced on the server for every admin page and API (see
[`specs/002-advanced-admin-panel/data-model.md`](specs/002-advanced-admin-panel/data-model.md)).

| Role | Access |
|---|---|
| Super Admin | Everything, including staff management. Legacy `ADMIN` accounts are treated as Super Admin. |
| Product Manager | Dashboard, products, categories, inventory, analytics, review moderation |
| Order Manager | Dashboard, orders, customers, analytics, coupons |
| Inventory Manager | Dashboard, inventory, analytics |
| Customer | Storefront only; no admin access |

Inactive staff accounts are refused at login and on every request with an existing session.
Admin mutations also reject cross-origin requests (same-origin/CSRF check).

## Getting started (local)

Requires Node.js 20+ and a PostgreSQL database. A free Neon database works; use a separate one
from production (ADR-005).

```bash
npm install                 # also runs prisma generate
cp .env.example .env        # set DATABASE_URL / DATABASE_URL_UNPOOLED; .env* is git-ignored
npm run db:migrate          # applies prisma/migrations to your database
npm run db:seed
npm run dev
```

Open <http://localhost:3000>. `npm run db:seed` creates the Super Admin from the `SEED_ADMIN_*`
variables and, unless `SEED_DEMO_MANAGERS="false"`, one demo account per manager role
(`product-manager@novacart.local`, `order-manager@novacart.local`,
`inventory-manager@novacart.local`) that share the seeded admin password. These are local demo
accounts only — change or disable them before any non-local deployment.

Full setup, RBAC walkthrough and manual checks:
[`specs/002-advanced-admin-panel/quickstart.md`](specs/002-advanced-admin-panel/quickstart.md).

## Verification

```bash
npx tsc --noEmit
npm test           # Vitest unit tests
npm run lint
npm run build
npm run test:e2e   # Playwright (first run: npx playwright install chromium)
```

E2E notes:

- `playwright.config.ts` starts `npm run dev` on port 3000, or **reuses any server already on
  port 3000** — stop stale dev servers first so tests run against the current code.
- E2E tests write to the database in `DATABASE_URL` (they create users, orders, coupons and
  reviews, and change one product's stock). Run them against a local/disposable database only,
  and re-run `npm run db:seed` if demo data drifts.

## Deployment (Vercel + Neon)

The app uses PostgreSQL on Neon ([ADR-005](history/adr/ADR-005-postgresql-on-neon-for-vercel.md)).
On Vercel, the `vercel-build` script runs `prisma generate`, applies migrations with
`prisma migrate deploy`, and then builds. Secrets live only in Vercel's environment settings.
Step-by-step guide: [`specs/002-advanced-admin-panel/vercel-deployment-guide.md`](specs/002-advanced-admin-panel/vercel-deployment-guide.md).
Background and rollback: [deployment & database migration plan](specs/002-advanced-admin-panel/deployment-migration-plan.md).

## Project structure

```text
src/app/          # Pages and API route handlers (single full-stack app)
src/components/   # Layout, product, cart, form, admin and UI components
src/lib/          # Auth, permissions, cart, validation, order and DB helpers
src/server/       # Guards, services and Prisma repositories
prisma/           # Schema, migrations and seed script
tests/            # Vitest unit tests and Playwright e2e tests
specs/            # Spec-Driven Development artifacts (spec, plan, tasks, contracts)
history/          # ADRs and prompt history
```

## Notes

This is a student demo. No real payment gateway is integrated, and no real secrets should be
committed. Specifications: [storefront](specs/001-novacart-ecommerce/spec.md) ·
[admin panel](specs/002-advanced-admin-panel/spec.md).
