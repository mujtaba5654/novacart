# Contract: Orders & Customers

**Feature**: 002-advanced-admin-panel

## GET /api/admin/orders

**Permission**: `orders.manage`
Query: `status`, `from`, `to`, `q` (order ref/customer name/email), `page`, `pageSize`; legacy `limit`/`offset` remain accepted.
Response: `{ items: AdminOrderSummary[], total, page, pageSize, pageCount }`.

## GET /api/admin/orders/:id

**Permission**: `orders.manage`
Response: `AdminOrderDetail` including customer/delivery snapshot, items, totals, current status, coupon snapshot if any, and status history.

## PATCH /api/admin/orders/:id/status

**Permission**: `orders.manage`
Body: `{ status: "PENDING"|"CONFIRMED"|"DELIVERED"|"CANCELLED" }`.
Rules: only valid transitions from existing `ORDER_TRANSITIONS`; same-transaction `OrderStatusHistory` with actor/time; `400 INVALID_TRANSITION` with clear message on invalid change; `404 NOT_FOUND`.

## GET /api/admin/customers

**Permission**: `customers.view`
Query: `q`, `from`, `to`, `page`, `pageSize`.
Response: `{ items: Array<{ id, name, email, createdAt, orderCount, totalSpent }>, total, page, pageSize, pageCount }` for role `CUSTOMER`.

## GET /api/admin/customers/:id

**Permission**: `customers.view`
Response: customer profile plus `orders` list (ref, date, total, status). `404 NOT_FOUND` when absent or not a customer.

Storefront order confirmation remains unchanged; checkout regression must still pass.
