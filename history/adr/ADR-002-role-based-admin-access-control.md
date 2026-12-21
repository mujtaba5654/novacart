# ADR-002: Role-Based Admin Access Control

> **Scope**: Document decision clusters, not individual technology choices. Group related decisions that work together (e.g., "Frontend Stack" not separate ADRs for framework, styling, deployment).

- **Status:** Accepted
- **Date:** 2026-12-19
- **Feature:** 002-advanced-admin-panel
- **Context:** Existing NovaCart authorization has only `CUSTOMER` and `ADMIN` roles, with a single `guardAdmin()` check in `src/server/guards.ts`. The feature requires four least-privilege admin roles, secure login, deactivation, Super Admin staff management, and server-side enforcement for every admin view and action. Signed HMAC session cookies already exist in `src/lib/auth.ts`.

## Decision

Adopt a centralized, server-enforced RBAC model built on the existing session:

- **Roles**: `SUPER_ADMIN`, `PRODUCT_MANAGER`, `ORDER_MANAGER`, `INVENTORY_MANAGER`, plus existing `CUSTOMER`; legacy `ADMIN` is normalized to Super Admin on every check.
- **Permission matrix**: Create `src/lib/permissions.ts` with named permissions (`dashboard.view`, `products.manage`, `categories.manage`, `inventory.manage`, `orders.manage`, `customers.view`, `analytics.view`, `coupons.manage`, `reviews.moderate`, `staff.manage`) and role-to-permission mapping.
- **Enforcement**: Add `guardPermission()` / `requirePermission()` in `src/server/guards.ts`; call from admin pages, API routes, and services. Navigation in `src/components/admin/AdminNav.tsx` only reflects permissions and never authorizes.
- **Session integrity**: Check `isActive` at login and on every authenticated request; never trust client-supplied role data.
- **Staff management**: Super Admin only can change roles and active status; prevent deactivating the last active Super Admin.
- **Request safety**: Apply same-origin/CSRF-safe checks for admin mutations and map failures to consistent `401`/`403` JSON or access-denied UI.

## Consequences

### Positive

- Least privilege is auditable in one matrix and testable across pages, APIs, and services.
- Legacy admin accounts keep working, preserving compatibility.
- Deactivation takes effect immediately even with an existing signed cookie.
- Consistent error states improve UX and make unauthorized access easy to verify.
- Permission changes are localized instead of scattered across route handlers.

### Negative

- The matrix must be maintained as new admin capabilities are added; missed permission checks remain a risk.
- More guard plumbing increases initial implementation effort.
- Legacy `ADMIN` normalization adds a transitional concept that must be documented and eventually removed.
- Over-restrictive defaults may require role tuning after real usage.

## Alternatives Considered

- **Client-only navigation checks**: Simpler but insecure; users could call APIs directly. Rejected because FR-003 requires server-side enforcement.
- **Per-route inline role strings**: Less setup but drifts easily and produces inconsistent denial behavior. Rejected for auditability.
- **Middleware-only authorization**: Centralized at the edge, but does not protect service/domain calls and complicates page-level states. Rejected as insufficient alone.
- **Separate staff table or external IdP/JWT**: More formal identity boundary, but larger migration/new dependency and unnecessary for the existing signed-session app. Rejected under smallest-change constraints.

## References

- Feature Spec: [spec.md](../../specs/002-advanced-admin-panel/spec.md) (FR-002–FR-006, US1)
- Implementation Plan: [plan.md](../../specs/002-advanced-admin-panel/plan.md) (Technical Context, Phase 2, US1)
- Research: [research.md](../../specs/002-advanced-admin-panel/research.md) (sections 1, 2, 5, 10)
- Data Model: [data-model.md](../../specs/002-advanced-admin-panel/data-model.md) (section 1, Role and permission model)
- Related ADRs: ADR-001 (single app boundary), ADR-003 (actor tracking for audit)
- Evaluator Evidence: [010-advanced-admin-panel-tasks.tasks.prompt.md](../prompts/002-advanced-admin-panel/010-advanced-admin-panel-tasks.tasks.prompt.md)
- Alignment Review: [012-adr-planning-alignment-review.misc.prompt.md](../prompts/002-advanced-admin-panel/012-adr-planning-alignment-review.misc.prompt.md)
