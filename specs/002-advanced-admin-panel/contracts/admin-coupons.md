# Contract: Coupons & Discounts

**Feature**: 002-advanced-admin-panel

## GET /api/admin/coupons

**Permission**: `coupons.manage`
Query: `q`, `status` (`ACTIVE|INACTIVE|EXPIRED|ALL`), `page`, `pageSize`.
Response: `{ items: CouponDto[], total, page, pageSize, pageCount }`.

## GET /api/admin/coupons/:id

**Permission**: `coupons.manage`; `404 NOT_FOUND` when absent.

## POST /api/admin/coupons

**Permission**: `coupons.manage`
Body: `{ code, type: "PERCENT"|"FIXED", value, startsAt, endsAt, usageLimit?, isActive? }`.
Validation: unique normalized code; allowed characters; PERCENT 1-100; FIXED positive cents; `startsAt <= endsAt`; non-negative usageLimit. `400 VALIDATION_ERROR`, `409 CODE_CONFLICT`.

## PATCH /api/admin/coupons/:id

**Permission**: `coupons.manage`; partial body of POST fields. Deactivation via `{ isActive: false }` blocks future use immediately.

## DELETE /api/admin/coupons/:id

**Permission**: `coupons.manage`; allowed only if never used (`usageCount === 0` and no order snapshots); otherwise `409 COUPON_IN_USE` and deactivate instead.

## Storefront application (server-side)

`POST /api/checkout` may accept `couponCode`. Validation rejects inactive/not-started/expired/over-limit/invalid code; one coupon per order; fixed discount capped at subtotal; percentage capped at 100; total never below zero; successful use increments `usageCount` atomically and stores a discount/order-coupon snapshot. If no storefront coupon field is shipped yet, admin CRUD and validation contracts are still implemented and ready for integration.
