# Data Model: NovaCart

**Branch**: `001-novacart-ecommerce` | **Date**: 2026-12-18  
**Spec**: [spec.md](./spec.md) | **Research**: [research.md](./research.md)

## Overview

This model supports the NovaCart spec: catalog browsing, session cart, guest-or-account checkout,
and admin management of products/orders. It is technology-aware only to the extent needed for
clarity (persistent store vs browser-session cart); implementation details live in the plan.

## Entities

### User

Represents a registered customer or administrator.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| id | unique identifier | yes | System-generated |
| name | string | yes | 2-80 chars, trimmed |
| email | string | yes | Valid email format; unique (case-insensitive) |
| passwordHash | string | yes | Hashed credential; never store plaintext |
| role | enum | yes | `CUSTOMER` or `ADMIN`; default `CUSTOMER` |
| createdAt | timestamp | yes | Set on creation |
| updatedAt | timestamp | yes | Updated on change |

**Validation rules**
- Email MUST be unique (FR-014).
- Password MUST meet minimum length (>= 8 chars) before hashing.
- Role MUST NOT be self-assigned to ADMIN via public signup.

**Relationships**
- User (customer) has zero-to-many Orders.

---

### Category

A grouping label for products.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| id | unique identifier | yes | System-generated |
| name | string | yes | 2-40 chars; unique |
| slug | string | yes | URL-safe, derived from name; unique |

**Relationships**
- Category has zero-to-many Products.

**Notes**
- Small fixed/managed set is sufficient (student scope). Seed initial categories.

---

### Product

A sellable catalog item.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| id | unique identifier | yes | System-generated |
| name | string | yes | 2-120 chars |
| slug | string | yes | URL-safe; unique |
| description | text | yes | 10-2000 chars |
| price | decimal (currency) | yes | > 0; stored in minor units or decimal with 2 places |
| currency | string | yes | Fixed `USD` (single-currency assumption) |
| imageUrl | string | yes | Valid URL or local/static path |
| categoryId | reference | yes | Must reference existing Category |
| isAvailable | boolean | yes | Default true; false hides/disables purchase |
| isFeatured | boolean | yes | Default false; used for homepage highlights |
| createdAt | timestamp | yes | Set on creation |
| updatedAt | timestamp | yes | Updated on change |

**Validation rules**
- Price MUST be positive (edge case).
- Required fields MUST be present for admin create/update (FR-016).
- Unavailable products MUST NOT be purchasable and MUST be handled at checkout.

**Relationships**
- Product belongs to one Category.
- Product appears in zero-to-many OrderItems.

---

### Cart (client-side session)

A shopper's current selection. Not a persisted database table in the baseline design.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| items | list<CartItem> | yes | Empty list allowed |
| updatedAt | timestamp | yes | Updated on any mutation |

**Validation rules**
- Cart persists across page navigation in same browser session (FR-007).
- Cart is cleared after successful order placement.

---

### CartItem (client-side session)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| productId | reference | yes | Must reference an existing product |
| name | string | yes | Snapshot for display |
| price | decimal | yes | Snapshot for display; re-validated at checkout |
| imageUrl | string | yes | Snapshot for display |
| quantity | integer | yes | >= 1; setting < 1 removes item |

**Validation rules**
- Adding same product twice increments quantity (edge case), not duplicate rows.
- Quantity change MUST recalculate line total and cart total (SC-004).

---

### Order

A confirmed checkout request.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| id | unique identifier | yes | System-generated |
| orderRef | string | yes | Human-friendly unique reference shown to customer |
| userId | reference | no | Null for guest checkout; set if logged in |
| customerName | string | yes | 2-80 chars |
| email | string | yes | Valid email |
| phone | string | yes | Valid phone format (basic) |
| addressLine1 | string | yes | Non-empty |
| city | string | yes | Non-empty |
| postalCode | string | yes | Non-empty |
| notes | string | no | Optional delivery note |
| subtotal | decimal | yes | Sum of line totals at time of order |
| total | decimal | yes | Equals subtotal in baseline (no tax/shipping) |
| currency | string | yes | `USD` |
| status | enum | yes | `PENDING`, `CONFIRMED`, `DELIVERED`, `CANCELLED` (default `PENDING`) |
| createdAt | timestamp | yes | Set on placement |

**Validation rules**
- Order MUST NOT be created when cart is empty (FR-011).
- All required contact/delivery fields MUST be valid (FR-008/FR-009).
- Order total MUST be computed server-side from current product data.

**Relationships**
- Order belongs to zero-or-one User.
- Order has one-to-many OrderItems.

**State transitions**
- `PENDING` -> `CONFIRMED` (admin)
- `CONFIRMED` -> `DELIVERED` (admin)
- `PENDING` -> `CANCELLED` (admin; optional but practical)
- No transitions from `DELIVERED` in baseline.

---

### OrderItem

A purchased line captured at checkout.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| id | unique identifier | yes | System-generated |
| orderId | reference | yes | Must reference Order |
| productId | reference | yes | References Product (historical reference) |
| productName | string | yes | Snapshot at purchase time |
| unitPrice | decimal | yes | Snapshot at purchase time |
| quantity | integer | yes | >= 1 |
| lineTotal | decimal | yes | unitPrice * quantity |

**Relationships**
- OrderItem belongs to one Order.
- OrderItem references one Product.

## Entity Relationship Summary

```text
Category 1 --- * Product
User 0..1 --- * Order
Order 1 --- * OrderItem
Product 1 --- * OrderItem
Cart (session) 1 --- * CartItem (session, references Product by id)
```

## Data Volume / Scale Assumptions

- Categories: < 20
- Products: < 100
- Orders: student-demo scale (< 1,000)
- Users: student-demo scale (< 1,000)
- Single administrator account seeded at setup.
