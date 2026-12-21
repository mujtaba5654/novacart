# Contract: Admin Product Management

**Branch**: `001-novacart-ecommerce` | **Date**: 2026-12-18

## Purpose

Defines administrator-only product CRUD operations.

## Data Types

### AdminProductInput

```json
{
  "name": "string",
  "description": "string",
  "price": 19.99,
  "categoryId": "string",
  "imageUrl": "string",
  "isAvailable": true,
  "isFeatured": false
}
```

`slug` is derived from `name` server-side and uniqueness is enforced; optional custom slug may be
accepted if unique.

### AdminProduct

Extends storefront ProductSummary with `id`, `categoryId`, `description`, `createdAt`, `updatedAt`.

## Operations

All operations require an authenticated session with `role === ADMIN`.

### GET /api/admin/products

List all products (including unavailable) for management.

**Query parameters**: `limit`, `offset`, optional `q`.

**Success (200)**

```json
{
  "items": [ "AdminProduct" ],
  "total": 25,
  "limit": 50,
  "offset": 0
}
```

**Errors**: 401 unauthenticated; 403 non-admin.

**Acceptance mapping**: FR-015, FR-016, US3 scenario 2 (view).

---

### POST /api/admin/products

Create a product.

**Body**: `AdminProductInput`

**Success (201)**: `AdminProduct`

**Errors**

- 400 VALIDATION_ERROR: missing required fields, price <= 0, invalid category reference.
- 401/403: auth failures.
- 409: slug/name conflict (if enforced).

**Acceptance mapping**: FR-016, US3 scenario 2; edge case invalid admin product fields.

---

### GET /api/admin/products/{id}

Retrieve a product for editing. **Success (200)**: `AdminProduct`. Errors: 401/403, 404.

---

### PATCH /api/admin/products/{id}

Update a product. **Body**: partial `AdminProductInput`.

**Success (200)**: updated `AdminProduct`  
**Errors**: 400 validation; 401/403; 404.

**Acceptance mapping**: FR-016, US3 scenario 3.

---

### DELETE /api/admin/products/{id}

Delete a product.

**Success (200)**: `{ "message": "Product deleted" }`  
**Errors**: 401/403; 404.

**Notes**
- Historical OrderItems keep `productName`/`unitPrice` snapshots and remain valid after deletion.
- Storefront listing excludes deleted products.

**Acceptance mapping**: FR-016, US3 scenario 4.

## Non-Goals

- Bulk import/export, supplier integrations, inventory forecasting, and image upload pipelines are
  out of scope for the student project. Image URLs or static paths are sufficient.
