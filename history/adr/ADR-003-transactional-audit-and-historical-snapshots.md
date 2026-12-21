# ADR-003: Transactional Audit and Historical Snapshots

> **Scope**: Document decision clusters, not individual technology choices. Group related decisions that work together (e.g., "Frontend Stack" not separate ADRs for framework, styling, deployment).

- **Status:** Accepted
- **Date:** 2026-12-19
- **Feature:** 002-advanced-admin-panel
- **Context:** The admin panel must update order status and stock while proving who changed what and when. Success criteria require 100% history coverage for status changes and inventory adjustments. Coupon rules can change after an order is placed, and products can be referenced by historical order items; naive deletion or mutable lookups would corrupt history. Existing order state transitions live in `src/lib/orders.ts`.

## Decision

Use relational audit records and immutable snapshots, written transactionally:

- **Order status history**: Add `OrderStatusHistory` with order, actor, previous status, new status, and timestamp. Write it in the same Prisma transaction as the status update and allow only transitions defined in `ORDER_TRANSITIONS`.
- **Inventory history**: Add `InventoryAdjustment` with product, before/after quantity, delta, reason, actor, and timestamp. Admin-origin adjustments require an actor; system-origin checkout decrements use `actorId = null` and `reason = "ORDER_PLACED"`.
- **Historical pricing/promotions**: Store a coupon/discount snapshot on the order so later coupon edits do not rewrite past totals.
- **Deletion protection**: Block hard deletion of products referenced by `OrderItem`; offer `isAvailable = false` as the non-destructive alternative.
- **No legacy backfill**: Existing orders keep their current status without fabricated historical rows.
- **Audit UI**: Expose status and inventory history through admin APIs/pages rather than relying on application logs.

## Consequences

### Positive

- Audit rows cannot drift from the primary change because they share a transaction.
- Historical order totals remain stable and explainable even if promotions or catalog data change.
- Queryable audit tables support admin review, support tickets, and future compliance needs.
- Product deletion risk is eliminated for historical orders.
- Clear actor/time semantics make responsibility visible.

### Negative

- Every relevant mutation gains an extra write and transaction boundary; careful error handling is required.
- Schema grows with audit tables and snapshot fields; reports must handle nullable/system actors.
- Legacy orders intentionally lack backfilled history, so audit coverage is 100% only for post-upgrade changes.
- Snapshot duplication increases storage and requires consistent formatting.

## Alternatives Considered

- **Application logs only**: Low effort, but not queryable in the admin UI and easy to lose. Rejected because history must be reviewable.
- **Eventual/separate audit writes**: Simpler primary path, but can lose audit rows on failure. Rejected because SC-004 requires 100% coverage.
- **JSON audit blobs**: Flexible, but weaker integrity, harder filtering, and poor relation support. Rejected.
- **Mutable coupon lookup at report time**: Avoids snapshots, but historical totals change when coupon rules change. Rejected.
- **Hard-delete products with cached order display names**: Simplifies catalog, but risks broken order detail integrity. Rejected in favor of deletion protection.

## References

- Feature Spec: [spec.md](../../specs/002-advanced-admin-panel/spec.md) (FR-011, FR-014, FR-017, DC-003–DC-006, SC-004)
- Implementation Plan: [plan.md](../../specs/002-advanced-admin-panel/plan.md) (Phase 2, US3, US4, US6)
- Research: [research.md](../../specs/002-advanced-admin-panel/research.md) (sections 3, 6, 8)
- Data Model: [data-model.md](../../specs/002-advanced-admin-panel/data-model.md) (sections 2, 3, 4)
- Related ADRs: ADR-002 (actor identity), ADR-004 (persistence boundary)
- Evaluator Evidence: [010-advanced-admin-panel-tasks.tasks.prompt.md](../prompts/002-advanced-admin-panel/010-advanced-admin-panel-tasks.tasks.prompt.md)
- Alignment Review: [012-adr-planning-alignment-review.misc.prompt.md](../prompts/002-advanced-admin-panel/012-adr-planning-alignment-review.misc.prompt.md)
