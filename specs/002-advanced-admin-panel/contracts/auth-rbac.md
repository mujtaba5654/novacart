# Contract: Authentication & Role-Based Access

**Feature**: 002-advanced-admin-panel

All admin endpoints/pages require a signed session cookie (existing `novacart_session`) and an active account with the required server-side permission.

## GET /api/auth/me

Returns the current account including role and active state. Unauthenticated returns `{ account: null }`.

## POST /api/auth/login

- Existing credentials flow; additionally rejects inactive accounts with `403 INACTIVE_ACCOUNT`.
- Legacy `ADMIN` role is presented to authorized callers as Super Admin-equivalent permissions.

## Server-side guards

- `guardUser()` — requires authenticated active user; `401 UNAUTHORIZED`.
- `guardPermission(permission)` — requires active admin with permission; `401 UNAUTHORIZED` or `403 FORBIDDEN` with `{ error: { code, message } }`.
- Page helpers redirect unauthenticated users to `/login` and render an access-denied state for insufficient permission.

## Permission requirements

| Area | Required permission |
|---|---|
| Dashboard | `dashboard.view` |
| Products / categories | `products.manage` / `categories.manage` |
| Orders | `orders.manage` |
| Customers | `customers.view` |
| Inventory | `inventory.manage` |
| Analytics | `analytics.view` |
| Coupons | `coupons.manage` |
| Reviews | `reviews.moderate` |
| Staff role/active management | `staff.manage` |

## POST /api/admin/staff/:id/role (Super Admin only)

Body: `{ role: "SUPER_ADMIN"|"PRODUCT_MANAGER"|"ORDER_MANAGER"|"INVENTORY_MANAGER"|"CUSTOMER" }`.
Response: updated account summary; `400 VALIDATION_ERROR` for invalid role; `404 NOT_FOUND` for unknown user.

## PATCH /api/admin/staff/:id/status (Super Admin only)

Body: `{ isActive: boolean }`. Prevents deactivating the last active Super Admin; response: updated account summary.
