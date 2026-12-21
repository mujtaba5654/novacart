# Research: Advanced Admin Panel

**Feature**: 002-advanced-admin-panel
**Date**: 2026-12-19

All technical-context unknowns were resolved from the inspected codebase and the existing spec; no `NEEDS CLARIFICATION` markers remain.

## 1. Role model and backward compatibility

- **Decision**: Add explicit admin roles (`SUPER_ADMIN`, `PRODUCT_MANAGER`, `ORDER_MANAGER`, `INVENTORY_MANAGER`) alongside `CUSTOMER` and legacy `ADMIN`; treat legacy `ADMIN` as `SUPER_ADMIN` in authorization; add an `isActive` flag checked on login and every session request.
- **Rationale**: Current `src/lib/types.ts` uses `"CUSTOMER" | "ADMIN"`, `src/lib/auth.ts` casts `user.role as Role`, and `src/server/guards.ts` only checks `role !== "ADMIN"`. Normalizing legacy `ADMIN` to full access preserves all existing accounts while enabling least privilege. Checking active status on every request prevents a stale cookie from bypassing deactivation.
- **Alternatives considered**: Separate staff table (rejected: larger migration/invention, no need); hardcoded role strings at call sites (rejected: error-prone and fails server-side consistency); client-only role checks (rejected: security requirement forbids).

## 2. Centralized permission matrix

- **Decision**: Create `src/lib/permissions.ts` with a role-to-permission map; extend `guardAdmin` and page helpers to require a specific permission (e.g. `products.manage`, `orders.manage`, `inventory.manage`, `customers.view`, `analytics.view`, `coupons.manage`, `reviews.moderate`, `staff.manage`).
- **Rationale**: Spec FR-002/003/004 requires server-side least privilege for every view/action. One matrix is auditable and testable; existing `guardUser`/`requireAdmin` can remain as thin wrappers for compatibility.
- **Alternatives considered**: Per-route inline checks only (rejected: drift and missed routes); middleware-only checks (rejected: still need data-layer/service checks for direct action calls).

## 3. Additive Prisma schema and migrations

- **Decision**: Add fields/models in `prisma/schema.prisma` with defaults: `User.isActive` default true; `Product.stockQuantity` default 0 and `lowStockThreshold` default 5; new `OrderStatusHistory`, `InventoryAdjustment`, `Coupon`, `ProductReview`, `OrderCouponSnapshot` (or equivalent coupon fields on Order) with required relations; keep existing fields/routes intact. Seed legacy `ADMIN` as `SUPER_ADMIN` and update seed products with safe stock values.
- **Rationale**: DC-001..DC-008 require backward-compatible additive changes. Existing rows must remain valid; no destructive data loss. Defaults prevent existing products from disappearing from the storefront.
- **Alternatives considered**: Recreate database/schema from scratch (rejected: violates preserve requirement); nullable-everywhere without defaults (rejected: complicates queries and breaks assumptions); storing audit history as JSON blobs (rejected: weaker integrity and queryability).

## 4. Database and deployment target

- **Decision**: Keep SQLite/Prisma for local development and document hosted deployment via `DATABASE_URL`; a production/Vercel deployment MUST use a persistent hosted database, never a serverless local SQLite file. Provider-specific schema remains a deployment follow-up, not a code change in this feature. README/quickstart will state that a persistent hosted database is required, secrets stay in environment settings, and Prisma remains the single data-access layer (ADR-004).
- **Rationale**: The current app uses SQLite (`prisma/schema.prisma`), `.env`/`.env.example`, and a local `db:migrate` script. Changing database engines would be a larger migration outside the smallest change; the spec asks to plan for eventual Vercel deployment, not to switch engines now.
- **Alternatives considered**: Introduce PostgreSQL in this feature (rejected: breaking local workflow and extra dependency/migration); keep SQLite file on Vercel (rejected: non-persistent filesystem); abstract DB layer (rejected: unnecessary abstraction).

## 5. Server-side validation and error handling

- **Decision**: Extend `src/lib/validation.ts` with validators for product stock/threshold, coupon fields, review rating/comment, inventory delta, and date ranges; reuse `ServiceError` for consistent `{ error: { code, message, details } }` JSON responses already used by checkout/admin APIs.
- **Rationale**: FR-010/022/023/026 require field-level validation and user-friendly errors. Existing code already has this pattern; reusing it is the smallest compatible change.
- **Alternatives considered**: New validation library dependency (rejected: constitution discipline/no new dep needed); trusting client input (rejected: security requirement).

## 6. Auditing: order status and inventory history

- **Decision**: Write audit rows in the same Prisma transaction as the primary update: `OrderStatusHistory` on every valid status change and `InventoryAdjustment` on every stock adjustment, storing actor id, timestamps, before/after, delta, and reason.
- **Rationale**: SC-004 requires 100% history coverage with actor/time. Transactions prevent a primary change existing without its audit row.
- **Alternatives considered**: Application logs only (rejected: not queryable/auditable in UI); separate eventual writes (rejected: partial history); no history for legacy rows (accepted explicitly: existing orders need no backfill beyond current status).

## 7. Analytics and revenue rules

- **Decision**: Compute analytics from `Order` totals with `status != CANCELLED`, filtered by `createdAt` range; trend points grouped by day; product performance grouped by `OrderItem.productId` (units sold and line total). Cancelled orders excluded from revenue per spec assumption; display empty/zero states.
- **Rationale**: FR-019/020 and SC-005 require consistent, verifiable totals. Existing `Order.totalCents` and `OrderItem.lineTotalCents` are the source of truth; no invented pricing.
- **Alternatives considered**: Counting all orders including cancelled (rejected: conflicts with spec); real payment data (out of scope); materialized views (unnecessary at target scale).

## 8. Coupons

- **Decision**: Store coupon rules and usage in a `Coupon` model; validate code uniqueness/format, percentage <= 100, positive fixed value, start <= end, active, usage count < limit; admin CRUD lives under `/api/admin/coupons`. Checkout applies at most one coupon, caps fixed discount at subtotal, prevents negative totals, and records a discount/order-coupon snapshot when applied. If storefront coupon entry is not added in the same slice, admin management and server validation are still delivered and ready for integration.
- **Rationale**: FR-021/022 and spec assumptions define one-coupon checkout and safe capping. The existing `placeOrder` service already recomputes totals server-side, making it the correct integration point.
- **Alternatives considered**: Multiple stacked coupons (rejected: scope); client-side-only validation (rejected: security); no order snapshot (rejected: historical totals would become ambiguous if coupon rules change).

## 9. Product reviews

- **Decision**: Add `ProductReview` with `PENDING|APPROVED|REJECTED`; customer submission endpoint stores `PENDING`; product detail shows only `APPROVED`; admin moderation endpoint changes status and records moderator/time.
- **Rationale**: FR-023/024 require no auto-publish and moderation visibility. This is additive to the existing product detail page and admin area.
- **Alternatives considered**: Auto-publish reviews (rejected: moderation requirement); separate public comments table without status (rejected: no moderation record).

## 10. UI and testing approach

- **Decision**: Reuse existing Tailwind/UI components and table patterns; add admin navigation/permission-aware links; add Vitest tests for pure permission/validation/analytics/coupon helpers and Playwright tests for role denial, critical admin CRUD/status/inventory/coupon/review smoke, plus existing storefront checkout regression. Run `npx tsc --noEmit`, `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`.
- **Rationale**: FR-025/027/028 and constitution III require visible states and evidence; current project already uses these gates. Responsive checks remain manual viewport checks in quickstart.
- **Alternatives considered**: New component library/e2e framework (rejected: extra dependencies); visual-only testing (rejected: insufficient verification).
