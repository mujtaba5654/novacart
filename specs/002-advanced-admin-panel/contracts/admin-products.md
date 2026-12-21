# Contract: Product Management

**Feature**: 002-advanced-admin-panel

Extends the existing `/api/admin/products` endpoints without changing their successful response shapes for existing fields.

## Common response fields added

`stockQuantity`, `lowStockThreshold` are included in product create/update/list responses.

## GET /api/admin/products

**Permission**: `products.manage`
Query: `q`, `categoryId`, `status` (`AVAILABLE|HIDDEN|LOW_STOCK|ALL`), `page` (>=1), `pageSize` (default 20, max 100); legacy `limit`/`offset` remain accepted.
Response: `{ items: AdminProductDto[], total, page, pageSize, pageCount }`.

## GET /api/admin/products/:id

**Permission**: `products.manage`; `404 NOT_FOUND` when absent.

## POST /api/admin/products

**Permission**: `products.manage`
Body: `{ name, description, price, categoryId, imageUrl, stockQuantity?, lowStockThreshold?, isAvailable?, isFeatured? }`.
Validation: required fields; positive price; non-negative stock/threshold; existing category; valid image reference. `400 VALIDATION_ERROR`, `409 SLUG_CONFLICT`.

## PATCH /api/admin/products/:id

**Permission**: `products.manage`; partial body of POST fields. Slug changes regenerate safely and remain unique.

## DELETE /api/admin/products/:id

**Permission**: `products.manage`; `409 PRODUCT_IN_USE` if any `OrderItem` references the product. Response: `{ deleted: true }`. Non-destructive alternative: PATCH `isAvailable: false`.

## Category management

Existing category list/create endpoints remain; create/update require `categories.manage` and validate unique name/slug.
