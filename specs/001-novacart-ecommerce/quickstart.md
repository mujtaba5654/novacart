# Quickstart: NovaCart Development

**Branch**: `001-novacart-ecommerce` | **Date**: 2026-12-18

## Prerequisites

- Node.js 20+ (LTS) and npm
- Git
- A modern browser (Chrome/Edge/Firefox/Safari, current versions)

## Initial Setup

```bash
git checkout 001-novacart-ecommerce
cd <repository-root>
npm install
cp .env.example .env.local
```

Configure `.env.local` with a session secret and local database settings. Never commit real
secrets.

## Database & Seed

```bash
npm run db:generate     # generate Prisma client
npm run db:migrate      # apply schema to local SQLite
npm run db:seed         # seed categories, sample products, admin account
```

Seeded admin credentials are documented in `.env.example`/README (local demo only). Change them
before any non-local deployment.

## Run Locally

```bash
npm run dev
```

Open `http://localhost:3000`.

## Verify Core Flow (P1)

1. Homepage shows NovaCart branding, featured products, and navigation to Shop/Cart/Account.
2. Shop page lists products with name, image, price, category.
3. Search by a known product name; category filter narrows results; "no results" state works.
4. Open a product detail page; add to cart.
5. Cart shows item with quantity controls; changing quantity updates totals; remove works.
6. Checkout with invalid/missing fields shows field-level errors and does not place order.
7. Checkout with valid details returns order confirmation with order reference; cart is cleared.

## Verify Accounts (P2)

1. Sign up with valid details; confirm success and logged-in state in navigation.
2. Log out; log back in with same credentials.
3. Try duplicate signup with same email; confirm clear error.
4. Try wrong password; confirm generic invalid-credentials error.

## Verify Admin (P3)

1. Log in with seeded admin account; open admin dashboard.
2. Create a product; confirm it appears in storefront listing.
3. Edit product; confirm updates appear.
4. Place an order as shopper; view it in admin orders; update status PENDING -> CONFIRMED.
5. Delete a test product; confirm it no longer appears in storefront.

## Tests and Checks

```bash
npm run test           # unit/logic tests (cart totals, validation, order totals)
npm run test:e2e       # smoke flows (browse-to-checkout, admin create) if configured
npm run lint           # formatting/lint gate
npm run build          # production build gate
```

## Responsive Check

Use browser devtools to verify desktop, tablet, and mobile widths:
- No horizontal scrolling on primary pages.
- Navigation and primary buttons reachable.
- Product cards, cart table, forms, and admin tables remain readable.
