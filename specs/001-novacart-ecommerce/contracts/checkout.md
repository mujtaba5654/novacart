# Contract: Checkout & Orders

**Branch**: `001-novacart-ecommerce` | **Date**: 2026-12-18

## Purpose

Defines order placement from the client-side cart, order confirmation, and admin order management.

## Data Types

### CheckoutInput

```json
{
  "items": [
    { "productId": "string", "quantity": 1 }
  ],
  "customer": {
    "name": "string",
    "email": "string",
    "phone": "string"
  },
  "delivery": {
    "addressLine1": "string",
    "addressLine2": "string | null",
    "city": "string",
    "postalCode": "string",
    "notes": "string | null"
  }
}
```

### OrderConfirmation

```json
{
  "orderRef": "string",
  "createdAt": "ISO-8601 datetime",
  "customerName": "string",
  "items": [
    {
      "productId": "string",
      "productName": "string",
      "unitPrice": 19.99,
      "quantity": 1,
      "lineTotal": 19.99
    }
  ],
  "subtotal": 19.99,
  "total": 19.99,
  "currency": "USD",
  "status": "PENDING"
}
```

### OrderAdminSummary

```json
{
  "id": "string",
  "orderRef": "string",
  "createdAt": "ISO-8601 datetime",
  "customerName": "string",
  "email": "string",
  "itemCount": 2,
  "total": 39.98,
  "status": "PENDING | CONFIRMED | DELIVERED | CANCELLED"
}
```

## Operations

### POST /api/checkout

Create an order from the submitted cart.

**Body**: `CheckoutInput`. If authenticated, server associates `userId` from session (client cannot
override).

**Success (201)**: `OrderConfirmation`

**Errors**

- 400 VALIDATION_ERROR: missing/invalid required fields; empty items; invalid quantity.
- 409 UNAVAILABLE_PRODUCT: one or more items no longer available; response includes product ids/names.
- 409 STALE_PRICE: product price changed since cart snapshot; response includes affected product ids
  and current prices so client can ask user to confirm/remove (baseline: block and instruct refresh).
- 401: not allowed if policy requires login (baseline: guest checkout allowed, so no 401 for orders).
- 500: unexpected server error.

**Server-side invariants**
- Recompute subtotal/total from current product prices.
- Create Order + OrderItems atomically.
- Never trust client-submitted totals.
- Clear client cart only after 201 success.

**Acceptance mapping**: FR-008, FR-010, FR-011, FR-009; US1 scenarios 8-9; edge cases empty cart,
unavailable product, invalid fields.

---

### GET /api/admin/orders

List orders for admin dashboard. **Requires ADMIN session.**

**Query parameters**: `status` (optional enum), `limit`, `offset`.

**Success (200)**

```json
{
  "items": [ "OrderAdminSummary" ],
  "total": 10,
  "limit": 50,
  "offset": 0
}
```

**Errors**

- 401: not authenticated.
- 403: authenticated but not ADMIN.

**Acceptance mapping**: FR-015, FR-017, US3 scenario 5.

---

### GET /api/admin/orders/{id}

Retrieve full order details (including items and customer/delivery fields). Requires ADMIN.

**Success (200)**: full order object (OrderConfirmation fields plus customer/delivery and id).  
**Errors**: 401/403 as above; 404 not found.

**Acceptance mapping**: US3 scenario 5.

---

### PATCH /api/admin/orders/{id}/status

Update an order's status. Requires ADMIN.

**Body**

```json
{ "status": "CONFIRMED | DELIVERED | CANCELLED" }
```

**Success (200)**: updated order summary.

**Errors**

- 400 VALIDATION_ERROR: invalid status value or illegal transition.
- 401/403: auth failures.
- 404: order not found.

**Allowed transitions**: `PENDING` -> `CONFIRMED`/`CANCELLED`; `CONFIRMED` -> `DELIVERED`/`CANCELLED`.

**Acceptance mapping**: FR-017, US3 scenario 6.

## Non-Goals

- No payment gateway calls, tax/shipping calculation, refunds, returns, or partial fulfillment.
