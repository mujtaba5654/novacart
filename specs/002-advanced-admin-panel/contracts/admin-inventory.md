# Contract: Inventory Management

**Feature**: 002-advanced-admin-panel

## GET /api/admin/inventory

**Permission**: `inventory.manage`
Query: `q`, `lowStockOnly` (boolean), `page`, `pageSize`.
Response: `{ items: Array<{ productId, name, skuSlug, stockQuantity, lowStockThreshold, isLowStock, updatedAt }>, total, page, pageSize, pageCount }`.

## PATCH /api/admin/inventory/:productId

**Permission**: `inventory.manage`
Body: `{ quantity: number, reason?: string }` (absolute quantity) or `{ delta: number, reason?: string }` (relative adjustment; exactly one of quantity/delta).
Rules: resulting quantity must be >= 0; reason trimmed and length-limited; product and audit row written in one transaction.
Response: `{ productId, previousQuantity, newQuantity, delta, adjustmentId }`.
Errors: `400 VALIDATION_ERROR`, `404 NOT_FOUND`.

## GET /api/admin/inventory/:productId/history

**Permission**: `inventory.manage`
Response: `{ items: InventoryAdjustmentDto[], total, page, pageSize, pageCount }` ordered newest first; actor name/id, before/after, delta, reason, time.

## Low-stock alerts

Products with `stockQuantity <= lowStockThreshold` appear in dashboard and inventory `lowStockOnly` results.
