# Contract: Product Reviews

**Feature**: 002-advanced-admin-panel

## POST /api/products/:slug/reviews (customer)

Body: `{ reviewerName?, rating: 1-5, comment }`. Signed-in users may omit reviewerName. Review stored as `PENDING`; response `{ reviewId, status: "PENDING", message }`. Invalid rating/comment returns `400 VALIDATION_ERROR`. Review is never publicly visible until approved.

## GET /api/admin/reviews

**Permission**: `reviews.moderate`
Query: `status` (`PENDING|APPROVED|REJECTED|ALL`), `q`, `page`, `pageSize`.
Response: `{ items: Array<{ id, productId, productName, reviewerName, rating, comment, status, createdAt }>, total, page, pageSize, pageCount }`.

## PATCH /api/admin/reviews/:id

**Permission**: `reviews.moderate`
Body: `{ status: "APPROVED"|"REJECTED" }`. Records moderator id and moderation time; `404 NOT_FOUND`, `400 VALIDATION_ERROR`.

## Storefront visibility

`GET /api/products/:slug` and `/products/[slug]` include only `APPROVED` reviews. Product performance/analytics do not include reviews.
