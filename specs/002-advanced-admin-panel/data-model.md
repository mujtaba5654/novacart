# Data Model: Advanced Admin Panel

**Feature**: 002-advanced-admin-panel
**Date**: 2026-12-19

All changes are additive to the existing `prisma/schema.prisma` models. Legacy rows must remain valid without destructive migration.

## 1. Role and permission model

### User (extended existing model)

| Field | Type | Rules / Notes |
|---|---|---|
| id | String (cuid, PK) | unchanged |
| name | String | unchanged |
| email | String (unique) | unchanged; lowercased at input |
| passwordHash | String | unchanged; bcrypt hash only |
| role | String / enum-like | existing `CUSTOMER`, `ADMIN` (legacy) plus `SUPER_ADMIN`, `PRODUCT_MANAGER`, `ORDER_MANAGER`, `INVENTORY_MANAGER` |
| isActive | Boolean | new; default `true`; checked on login and every authenticated request |
| createdAt / updatedAt | DateTime | unchanged |

- Legacy mapping: `ADMIN` is treated as `SUPER_ADMIN` by every permission check; seed creates `SUPER_ADMIN`.
- `AccountSummary` includes `id`, `name`, `email`, `role`, `isActive`; role is never trusted from the client.

### Permission matrix

| Permission | SUPER_ADMIN | PRODUCT_MANAGER | ORDER_MANAGER | INVENTORY_MANAGER | CUSTOMER |
|---|---|---|---|---|---|
| `dashboard.view` | yes | yes | yes | yes | no |
| `products.manage` | yes | yes | no | no | no |
| `categories.manage` | yes | yes | no | no | no |
| `inventory.manage` | yes | yes | no | yes | no |
| `orders.manage` | yes | no | yes | no | no |
| `customers.view` | yes | no | yes | no | no |
| `analytics.view` | yes | yes | yes | yes | no |
| `coupons.manage` | yes | no | yes | no | no |
| `reviews.moderate` | yes | yes | no | no | no |
| `staff.manage` | yes | no | no | no | no |

Read-only dashboard/analytics visibility for all admin roles uses filtered metrics; staff management is Super Admin only.

`categories.manage` authorizes validating/assigning existing categories during product management; standalone category CRUD is not a separate user story in this feature.

## 2. Catalog and inventory

### Product (extended existing model)

| Field | Type | Rules / Notes |
|---|---|---|
| id, name, slug, description | existing | name/description required; slug unique, URL-safe |
| priceCents | Int | positive integer |
| currency | String | default `USD` |
| imageUrl | String | required URL/reference; validated as non-empty http(s) URL or safe app path |
| categoryId / category | relation | existing; category must exist |
| isAvailable / isFeatured | Boolean | existing |
| stockQuantity | Int | new; default `0` for new records; non-negative; existing products seeded to safe positive values (e.g. 10) |
| lowStockThreshold | Int | new; default `5`; non-negative |
| createdAt / updatedAt | DateTime | existing |
| orderItems | relation | existing; prevents unsafe delete when history exists |
| adjustments | relation | new InventoryAdjustment[] |

### InventoryAdjustment (new)

| Field | Type | Rules / Notes |
|---|---|---|
| id | String (cuid, PK) | new |
| productId / product | relation | required; product must exist |
| actorId / actor | relation to User | admin who made an admin-origin change; nullable for system-origin checkout decrements with `reason: "ORDER_PLACED"` |
| previousQuantity | Int | snapshot before change |
| newQuantity | Int | snapshot after change |
| delta | Int | `newQuantity - previousQuantity` |
| reason | String? | optional note, trimmed/length-limited |
| createdAt | DateTime | default now |

Validation: every adjustment writes with the product update in one transaction; `newQuantity >= 0`; invalid/negative values rejected. Admin-origin adjustments require `actorId`; checkout-origin decrements are system-origin (`actorId = null`) and use the fixed reason `ORDER_PLACED`.

Low-stock rule: `stockQuantity <= lowStockThreshold` (and product available) triggers dashboard/inventory alert.

## 3. Orders, history, and customers

### Order (extended existing model)

| Field | Type | Rules / Notes |
|---|---|---|
| id, orderRef | existing | unique ref |
| userId / user | existing optional relation | registered customer link when available |
| customerName, email, phone, address fields, notes | existing | immutable order snapshot |
| subtotalCents, totalCents, currency | existing | server-calculated; source of analytics revenue |
| status | existing String/enum-like | `PENDING|CONFIRMED|DELIVERED|CANCELLED` |
| couponId / coupon relation or snapshot fields | new optional | records applied coupon and discount snapshot; see Coupon below |
| statusHistory | relation | new OrderStatusHistory[] |
| items | relation | existing OrderItem[]; product snapshot preserved |

### OrderStatusHistory (new)

| Field | Type | Rules / Notes |
|---|---|---|
| id | String (cuid, PK) | new |
| orderId / order | relation | required |
| actorId / actor | relation to User | admin who changed status; required |
| fromStatus / toStatus | status values | previous/new status |
| createdAt | DateTime | default now |

Validation: created in same transaction as status update; only valid transitions allowed.

### Order status transitions (existing rules reused from `src/lib/orders.ts`)

| From | Allowed |
|---|---|
| PENDING | CONFIRMED, CANCELLED |
| CONFIRMED | DELIVERED, CANCELLED |
| DELIVERED | none |
| CANCELLED | none |

### Customer management (derived from existing User + Order)

- Search/filter over `User` records with `role = CUSTOMER` by name/email/date.
- Customer profile shows account fields and order history (from `Order.userId`); guest order contact records are visible only through order management, not as accounts.

## 4. Coupons

### Coupon (new)

| Field | Type | Rules / Notes |
|---|---|---|
| id | String (cuid, PK) | new |
| code | String (unique) | normalized uppercase; alnum/hyphen/underscore; non-empty |
| type | String | `PERCENT` or `FIXED` |
| value | Int | PERCENT: 1-100 (basis points or percent integer per implementation contract); FIXED: positive cents |
| startsAt / endsAt | DateTime | required; `startsAt <= endsAt` |
| usageLimit | Int? | null = unlimited; non-negative when set |
| usageCount | Int | default 0; non-negative; incremented atomically with successful order |
| isActive | Boolean | default true; deactivation blocks application immediately |
| createdBy / creator | relation to User | admin creator; required |
| createdAt / updatedAt | DateTime | timestamps |
| orders | relation | optional order association/snapshot |

Validation/application rules: code must be active, started, not expired, under limit; fixed discount capped at order subtotal; percentage capped at 100%; totals never below zero; one coupon per order; order stores discount snapshot so later coupon edits do not rewrite history.

## 5. Reviews

### ProductReview (new)

| Field | Type | Rules / Notes |
|---|---|---|
| id | String (cuid, PK) | new |
| productId / product | relation | required |
| userId / user | optional relation | registered reviewer when signed in; otherwise null |
| reviewerName | String | required, trimmed, length-limited |
| rating | Int | 1-5 |
| comment | String | required, trimmed, length-limited; reject empty/spam-like repeated content |
| status | String | `PENDING|APPROVED|REJECTED`; default `PENDING` |
| moderatedBy / moderator | optional relation to User | set on approve/reject |
| moderatedAt | DateTime? | set on approve/reject |
| createdAt / updatedAt | DateTime | timestamps |

State transitions: `PENDING -> APPROVED`, `PENDING -> REJECTED`, `APPROVED -> REJECTED`, `REJECTED -> APPROVED` (re-review allowed by admin). Public product detail shows only `APPROVED`.

## 6. Analytics (derived, no persisted table)

- Input: orders filtered by `createdAt` within inclusive date range.
- Revenue: sum `totalCents` for `status != CANCELLED`; cancelled excluded.
- Order count: count of included orders; trend points grouped by calendar day in the selected range.
- Product performance: group `OrderItem` rows of included orders by `productId`; units sold = sum quantity; revenue = sum `lineTotalCents`; exclude cancelled orders.
- Empty range produces zero totals and empty arrays, not an error.

## 7. Compatibility notes

- No existing field is removed or renamed; existing `ADMIN` records and `CUSTOMER` records map to the new role model.
- Existing product/order/category/user IDs and routes remain unchanged.
- Existing order detail snapshots remain authoritative even if a product is hidden or marked unavailable.
- Product deletion is blocked when `orderItems` reference the product; non-destructive alternative is `isAvailable = false`.
- Database boundary (ADR-004): this feature keeps the existing Prisma provider for local/dev; production/Vercel deployments must point `DATABASE_URL` to a persistent hosted database. The local SQLite file is not durable on serverless hosts and must not be used in production.
- Provider changes (for example, SQLite to PostgreSQL) are a separate deployment/migration follow-up, not part of this feature's additive schema changes. Do not introduce a database-agnostic abstraction; Prisma remains the single source of truth for schema, migrations, and data access.
