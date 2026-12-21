# Quickstart: Advanced Admin Panel

**Feature**: 002-advanced-admin-panel

This feature upgrades the existing NovaCart app in place. Use the existing repository root (`D:\opencode website`) and the current branch `002-advanced-admin-panel`.

## 1. Setup (local)

> **Since ADR-005 (branch `003-postgres-deployment`) the database is PostgreSQL.** Set `DATABASE_URL` and `DATABASE_URL_UNPOOLED` in `.env` to a non-production PostgreSQL/Neon database before running the commands below. The older SQLite notes in this file describe feature 002 as it was verified on 2026-12-21.

```bash
npm install                  # also runs prisma generate
cp .env.example .env         # never commit secrets
npm run db:migrate
npm run db:seed
npm run dev
```

Open <http://localhost:3000>. The seeded Super Admin uses the `SEED_ADMIN_*` values (legacy `ADMIN` remains valid and is treated as Super Admin). Unless `SEED_DEMO_MANAGERS="false"`, the seed also creates `product-manager@novacart.local`, `order-manager@novacart.local`, and `inventory-manager@novacart.local`, which share the seeded admin password and are for local demos only.

Environment check (pre-implementation): `.env.example` and the locally active `.env` both define `DATABASE_URL`, `SESSION_SECRET`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, and `SEED_ADMIN_NAME`. The optional `.env.local` was absent; the existing ignored `.env` was used. No secret values are committed. Production/Vercel must still use a persistent hosted `DATABASE_URL` per ADR-004.

Baseline gates (pre-implementation, 2026-12-19): `npm test` passed 11/11 tests, `npm run lint` reported no warnings or errors, and `npm run build` succeeded with 21 routes. No pre-existing deviations were found.

## 2. Database migration expectations

- Prisma migration is additive: new fields get defaults; no existing user/product/order/category data is deleted.
- Existing products receive safe stock defaults (seed sets positive values) so storefront availability is unchanged.
- Existing orders keep their current status; no backfilled audit history is required.
- Per ADR-004, local development keeps the current SQLite provider; production/Vercel deployment MUST point `DATABASE_URL` to a persistent hosted database and MUST NOT rely on a serverless local SQLite file. Provider changes (for example, to PostgreSQL) are a separate deployment/migration follow-up, not part of this feature's code changes. Keep provider/deployment configuration in environment/docs; do not commit secrets.

## 3. Verification gates

```bash
npx tsc --noEmit
npm test
npm run lint
npm run build
npm run test:e2e   # requires: npx playwright install chromium
```

E2E notes:

- `playwright.config.ts` starts `npm run dev` on port 3000 but **reuses any server already listening on 3000**. Stop stale dev servers first, or the suite tests old code.
- The suite writes to the `DATABASE_URL` database: it creates users, orders, coupons and reviews, and sets one product's stock. Use only a local or disposable database.

### Recorded results — local SQLite (2026-12-21, T075)

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | Pass, 0 errors |
| `npm test` | Pass, 12 files / 47 tests |
| `npm run lint` | Pass, 0 errors, 1 warning (`@next/next/no-img-element` in `src/app/products/[slug]/page.tsx`; plain `<img>` is intentional for arbitrary admin-supplied image URLs) |
| `npm run build` | Pass, all routes compiled |
| Playwright e2e | Pass, 20/20, on three consecutive full runs against a production build (`next start`) |

Fixed while running these gates:

- Invalid UTF-8 bytes in `CouponTable.tsx`, `admin/analytics/page.tsx`, and `products/[slug]/page.tsx` broke `next build`.
- Lost `→` and `★` characters had become `?`. This affected review stars on the storefront and in admin, and one e2e assertion.
- The customers, coupons and reviews admin pages crashed in production. Their table components were marked `"use client"` while receiving a function prop from a server page.
- An inventory "Change amount" decrease (negative delta) was wrongly rejected. A regression unit test now covers it.
- Coupon PATCH now validates the merged result. A partial edit can no longer make `endsAt` earlier than `startsAt` or a PERCENT value above 100.
- Review validation errors now keep their real field (rating, name or comment).
- Image references starting `/\` are rejected. Browsers treat them as protocol-relative.
- Several e2e tests had bugs of their own: selectors, races, and reliance on shared data.

Hosted persistence has **not** been verified. Re-run every gate against the hosted database once `DATABASE_URL` is configured (ADR-004).

## 4. RBAC verification

1. Sign in as Super Admin: all admin sections visible; staff role/status changes succeed.
2. Sign in as Product Manager: products/inventory/reviews visible; orders/coupons/staff actions blocked server-side and in nav.
3. Sign in as Order Manager: orders/customers/coupons visible; product/inventory/staff actions blocked.
4. Sign in as Inventory Manager: inventory and alerts visible; unrelated actions blocked.
5. As customer/signed-out, open any `/admin/*` URL and call any admin API directly: access denied, no protected data.
6. Deactivate an admin, then attempt login and reuse an existing session: access denied.

## 5. Admin workflow smoke

- Dashboard shows totals, recent orders, sales summary, low-stock alert.
- Create/edit product with stock/threshold/image; confirm it appears in admin list and storefront.
- Attempt to delete a product used in an order: blocked; mark unavailable instead.
- Adjust stock; confirm low-stock alert and inventory history entry with actor/time.
- Place a storefront order; update status through allowed transitions; confirm history and customer order view.
- Apply a valid coupon at checkout; confirm discount, zero-floor, usage count, and snapshot. Reject expired/inactive/over-limit coupon.
- Submit a review; confirm pending/not public; approve it; confirm visible on product; reject it; confirm hidden.

## 6. Responsive/manual checks

Check `/admin` and each admin list/form at desktop (1280px), tablet (768px), and mobile (375px): navigation usable, tables horizontally scrollable, forms fit viewport, empty/error/success states readable.

### Recorded results (2026-12-21, T076)

An automated Playwright audit signed in as Super Admin and loaded 20 pages at 375×812, 768×1024 and 1280×800. For each page it checked that `document.scrollWidth` did not exceed the viewport (content inside intentional horizontal scrollers excluded) and took screenshots for visual review.

Pages: `/`, `/products`, `/products/[slug]`, `/cart`, `/checkout`, `/admin`, `/admin/products`, `/admin/products/[id]`, `/admin/orders`, `/admin/orders/[id]`, `/admin/customers`, `/admin/customers/[id]`, `/admin/inventory`, `/admin/inventory/[id]/history`, `/admin/analytics`, `/admin/coupons`, `/admin/coupons/new`, `/admin/coupons/[id]`, `/admin/reviews`, `/admin/staff`.

| Viewport | Result |
|---|---|
| Mobile 375px | 20/20 OK, after fixing 4 pages that overflowed (products 738px, analytics 538px, order detail 538px, inventory history 658px). The cause was CSS grid items whose wide tables stretched the page instead of scrolling; fixed with `min-w-0`. |
| Tablet 768px | 20/20 OK |
| Desktop 1280px | 20/20 OK |

From the screenshots: admin navigation wraps and stays usable on mobile, filter forms stack to one column, wide tables scroll horizontally inside their cards, and the analytics, order and empty states are readable. Admin routes now also have a loading skeleton (`src/app/admin/loading.tsx`) and a recoverable error state with retry (`src/app/admin/error.tsx`).

## 7. Deployment notes (GitHub/Vercel)

- Commit only source/config; keep `.env*` local/ignored and configure secrets in the host environment.
- Set `SESSION_SECRET`, `DATABASE_URL`, and seed variables in Vercel/host settings; never commit them to source control.
- Point `DATABASE_URL` at a persistent hosted database compatible with the deployed Prisma provider. Do not deploy with the local SQLite file; Vercel's filesystem is ephemeral and non-durable.
- Run Prisma generate/migrate (and seed only if intentionally initializing data) against the hosted database as part of the documented deployment workflow before starting the app.
- Changing the Prisma provider (for example, SQLite to PostgreSQL) is a separate deployment/migration follow-up under ADR-004; create a separate migration plan and verification pass before production rollout if a provider switch is required.
- Re-run the verification gates from section 3 after deployment configuration is in place; local gate results do not prove hosted persistence.

### GitHub/Vercel deployment checklist

1. [ ] Owner approves the provider switch and migration plan in [`deployment-migration-plan.md`](deployment-migration-plan.md) (recommended: managed PostgreSQL via the Vercel Marketplace, e.g. Neon). Record the decision in a new ADR.
2. [ ] Provider switch implemented on its own branch: PostgreSQL baseline migration, case-insensitive search, all gates green against a dev database.
3. [ ] Push source to GitHub with no `.env*`, `*.db`, `.next/` or `test-results/` (already in `.gitignore`).
4. [ ] Vercel environment variables set: `DATABASE_URL` (persistent hosted DB, pooled), `DIRECT_URL` if the plan uses it, a new random `SESSION_SECRET`, production `SEED_ADMIN_*`, `SEED_DEMO_MANAGERS="false"`.
5. [ ] `prisma migrate deploy` applied to the production database (never `migrate dev` or `reset`).
6. [ ] Seed run once to create the first Super Admin, then password rotated.
7. [ ] Preview deployment smoke-tested with sections 4–5 of this guide, then promoted.
