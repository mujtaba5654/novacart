# Contract: Products (Storefront Browsing)

**Branch**: `001-novacart-ecommerce` | **Date**: 2026-12-18

## Purpose

Defines read-only product operations used by the homepage, product listing, and product detail views.

## Data Types

### ProductSummary

```json
{
  "id": "string",
  "slug": "string",
  "name": "string",
  "price": 19.99,
  "currency": "USD",
  "imageUrl": "string",
  "category": { "id": "string", "name": "string", "slug": "string" },
  "isAvailable": true,
  "isFeatured": false
}
```

### ProductDetail

Extends ProductSummary with:

```json
{
  "description": "string",
  "createdAt": "ISO-8601 datetime"
}
```

## Operations

### GET /api/products

List available products, optionally filtered.

**Query parameters**

| Name | Type | Required | Rules |
|------|------|----------|-------|
| q | string | no | Case-insensitive match on name and description |
| category | string | no | Category slug; must match existing category |
| featured | boolean | no | `true` returns only featured products |
| limit | integer | no | 1-100; default 50 |
| offset | integer | no | >= 0; default 0 |

**Success (200)**

```json
{
  "items": [ "ProductSummary" ],
  "total": 42,
  "limit": 50,
  "offset": 0
}
```

**Errors**

- 400: invalid query parameter (non-positive limit, negative offset).
- 500: unexpected server error (generic message; no internal details).

**Acceptance mapping**: FR-002, FR-003, FR-004 (partial), FR-019 (empty state via empty `items`).

---

### GET /api/products/{slug}

Retrieve one product detail.

**Path parameters**

- `slug`: product URL slug.

**Success (200)**: `ProductDetail`

**Errors**

- 404: product not found or unavailable? Unavailable products should still be viewable but not
  purchasable; return 200 with `isAvailable: false` for detail if record exists.
- 500: unexpected server error.

**Acceptance mapping**: FR-004, FR-019.

---

### GET /api/categories

List categories for navigation/filter UI.

**Success (200)**

```json
{
  "items": [
    { "id": "string", "name": "string", "slug": "string" }
  ]
}
```

**Acceptance mapping**: FR-003.
