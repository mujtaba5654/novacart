---

description: "Task list for Advanced Admin Panel implementation"
---

# Tasks: Advanced Admin Panel

**Input**: Design documents from `/specs/002-advanced-admin-panel/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/, quickstart.md, ADR-001–ADR-004 (accepted architecture decisions)

**Architecture boundaries**: Follow ADR-001 (in-place additive), ADR-002 (server-enforced RBAC), ADR-003 (transactional audit/snapshots), and ADR-004 (local SQLite stays for development; production/Vercel requires a persistent hosted `DATABASE_URL`; provider switch and database abstraction are out of scope).

**Tests**: Included because the feature spec explicitly requires acceptance/regression verification (SC-001, SC-004, SC-005, SC-008) and the plan mandates Vitest + Playwright gates. Test tasks are written first and must fail before implementation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1–US7). Setup, Foundational, and Polish tasks have no story label.
- Include exact file paths in descriptions.

## Path Conventions

- **Single project**: `src/`, `tests/`, `prisma/` at repository root
- All paths below are relative to `D:\opencode website`
- Existing storefront files are extended, not replaced
- Repository modules are thin Prisma-backed domain data helpers; do not add a provider-agnostic database abstraction or switch providers in this feature (ADR-004)

## Task Summary

- **Total tasks**: 76
- **Setup**: 4 (T001–T004)
- **Foundational**: 11 (T005–T015)
- **US1 (P1) Secure Role-Based Admin Access**: 9 (T016–T024)
- **US2 (P2) Operations Dashboard and Product Management**: 9 (T025–T033)
- **US3 (P3) Order and Customer Management**: 10 (T034–T043)
- **US4 (P4) Inventory Control**: 7 (T044–T050)
- **US5 (P5) Sales Analytics**: 6 (T051–T056)
- **US6 (P6) Coupons and Discounts**: 7 (T057–T063)
- **US7 (P7) Product Review Moderation**: 7 (T064–T070)
- **Polish & Cross-Cutting**: 6 (T071–T076)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the existing NovaCart baseline, environment configuration, and shared folders before any additive work.

- [X] T001 [P] Read the governing design documents `specs/002-advanced-admin-panel/plan.md`, `specs/002-advanced-admin-panel/spec.md`, `specs/002-advanced-admin-panel/data-model.md`, `specs/002-advanced-admin-panel/research.md`, `specs/002-advanced-admin-panel/quickstart.md`, `history/adr/ADR-001-in-place-additive-admin-extension.md`, `history/adr/ADR-002-role-based-admin-access-control.md`, `history/adr/ADR-003-transactional-audit-and-historical-snapshots.md`, and `history/adr/ADR-004-deployment-and-data-persistence-strategy.md`
- [X] T002 [P] Verify environment configuration in `.env.example` and local `.env.local` contains `DATABASE_URL`, `SESSION_SECRET`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, and `SEED_ADMIN_NAME` without committing secrets; document that production/Vercel must use a persistent hosted `DATABASE_URL` in `specs/002-advanced-admin-panel/quickstart.md` per ADR-004
- [X] T003 [P] Run the existing baseline gates `npm test`, `npm run lint`, and `npm run build` from `package.json` and record any pre-existing deviations in `specs/002-advanced-admin-panel/quickstart.md`
- [X] T004 [P] Create the shared admin folders `src/components/admin/`, `src/app/admin/{inventory,customers,analytics,coupons,reviews,staff}/`, `src/app/api/admin/{dashboard,inventory,customers,analytics,coupons,reviews,staff}/`, `src/server/services/`, `src/server/repositories/`, `tests/unit/`, and `tests/e2e/` per `specs/002-advanced-admin-panel/plan.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Additive schema, shared types/permissions/guards, validation, and admin UI shell that ALL user stories depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 Extend `prisma/schema.prisma` with additive `User.isActive`, expanded role values, `Product.stockQuantity`, `Product.lowStockThreshold`, and new `OrderStatusHistory`, `InventoryAdjustment`, `Coupon`, `ProductReview`, and order coupon-snapshot fields per `specs/002-advanced-admin-panel/data-model.md`
- [X] T006 Update `prisma/seed.ts` to seed legacy `ADMIN` as Super Admin-equivalent, safe product stock/threshold values, a Super Admin account, and optional demo manager accounts; then run `npm run db:generate`, `npm run db:migrate`, and `npm run db:seed` from `package.json`
- [X] T007 [P] Extend `src/lib/types.ts` with `Role`, `Permission`, role-normalization types, session/account active flag, and admin DTOs for product, inventory, order, customer, coupon, review, and dashboard per `specs/002-advanced-admin-panel/data-model.md`
- [X] T008 [P] Create `src/lib/permissions.ts` with the role-to-permission matrix, `hasPermission()`, `isAdminRole()`, and legacy `ADMIN` → Super Admin normalization from `specs/002-advanced-admin-panel/data-model.md`
- [X] T009 Update `src/lib/auth.ts` so `getCurrentUser()`/`requireAdmin()` reject inactive accounts, expose normalized roles, and keep existing signed-cookie behavior in `src/lib/auth.ts`
- [X] T010 Update `src/server/guards.ts` to add `guardPermission(permission)` and page-level `requirePermission(permission)` while preserving `guardUser()` and `guardAdmin()` compatibility
- [X] T011 [P] Extend `src/lib/validation.ts` with reusable product, inventory, coupon, review, date-range, and search/filter validators that throw field-level `ServiceError` values from `src/lib/service-error.ts`
- [X] T012 [P] Create shared admin UI primitives in `src/components/admin/AdminShell.tsx`, `src/components/admin/StatCard.tsx`, `src/components/admin/DataTable.tsx`, `src/components/admin/Pagination.tsx`, `src/components/admin/EmptyState.tsx`, and `src/components/admin/LoadingState.tsx`
- [X] T013 Create permission-aware navigation in `src/components/admin/AdminNav.tsx` and wrap all admin pages with `src/app/admin/layout.tsx`
- [X] T014 [P] Create the access-denied UI in `src/components/admin/AccessDenied.tsx` and `src/app/admin/access-denied/page.tsx`
- [X] T015 Run `npx tsc --noEmit` from `package.json` to verify the foundational type surface and confirm `src/server/repositories/` remains thin Prisma-backed code with no provider abstraction per ADR-004

**Checkpoint**: Foundation ready — user story implementation can now begin in priority order.

---

## Phase 3: User Story 1 - Secure Role-Based Admin Access (Priority: P1) 🎯 MVP

**Goal**: Staff sign in with role-specific access; customers and signed-out visitors cannot reach admin pages or actions; Super Admin can manage staff roles and active status.

**Independent Test**: Sign in as Super Admin, Product Manager, Order Manager, Inventory Manager, a regular customer, and signed-out; confirm allowed pages/actions succeed and disallowed pages/actions are blocked server-side with clear messages; deactivate an admin and confirm login/session denial.

### Tests for User Story 1

- [X] T016 [P] [US1] Add unit tests for permission matrix, role normalization, and inactive-account denial in `tests/unit/permissions.test.ts`
- [X] T017 [P] [US1] Add Playwright role-denial test for `/admin/*` pages and admin APIs in `tests/e2e/admin-rbac.spec.ts`

### Implementation for User Story 1

- [X] T018 [US1] Update `src/app/api/auth/login/route.ts` and `src/server/services/user.service.ts` to reject inactive accounts and return normalized roles
- [X] T019 [US1] Update `src/app/api/auth/me/route.ts` to include normalized role and active status in the account summary
- [X] T020 [US1] Implement staff role/status services and queries in `src/server/services/staff.service.ts` and `src/server/repositories/staff.repository.ts`
- [X] T021 [US1] Implement protected staff APIs in `src/app/api/admin/staff/route.ts`, `src/app/api/admin/staff/[id]/role/route.ts`, and `src/app/api/admin/staff/[id]/status/route.ts` with `staff.manage` permission
- [X] T022 [US1] Implement staff management UI in `src/app/admin/staff/page.tsx`, `src/components/forms/StaffRoleForm.tsx`, and `src/components/forms/StaffStatusForm.tsx`
- [X] T023 [US1] Wire permission-aware links and page guards into `src/components/admin/AdminNav.tsx` and `src/app/admin/layout.tsx`
- [X] T024 [US1] Map forbidden/inactive errors from `src/server/guards.ts` to the access-denied UI in `src/app/admin/access-denied/page.tsx`

**Checkpoint**: US1 is fully functional and independently testable; this is the MVP increment.

---

## Phase 4: User Story 2 - Operations Dashboard and Product Management (Priority: P2)

**Goal**: Authorized Product Managers/Super Admins see store health metrics and manage an accurate, searchable, paginated product catalog with stock-aware fields.

**Independent Test**: Sign in as Product Manager, review dashboard metrics/alerts, create/edit/delete a product with image/price/category/stock, search/filter/paginate the list, and confirm storefront and admin views reflect the change.

### Tests for User Story 2

- [X] T025 [P] [US2] Add unit tests for dashboard aggregation, revenue exclusions, and low-stock detection in `tests/unit/dashboard.service.test.ts`
- [X] T026 [P] [US2] Add Playwright test for product CRUD, search/filter/pagination, and storefront visibility in `tests/e2e/admin-products.spec.ts`

### Implementation for User Story 2

- [X] T027 [P] [US2] Implement dashboard service and repository in `src/server/services/dashboard.service.ts` and `src/server/repositories/dashboard.repository.ts` using order/product/customer aggregates
- [X] T028 [US2] Implement dashboard API and page in `src/app/api/admin/dashboard/route.ts`, `src/app/admin/page.tsx`, and `src/components/admin/DashboardCards.tsx`
- [X] T029 [P] [US2] Extend product DTOs and validation in `src/lib/types.ts` and `src/lib/validation.ts` for stock, threshold, positive price, valid category, and image reference
- [X] T030 [US2] Extend `src/server/services/admin-product.service.ts` and `src/server/repositories/product.repository.ts` with stock fields, search/category/status filters, pagination, and order-history deletion protection
- [X] T031 [US2] Extend `src/app/api/admin/products/route.ts` and `src/app/api/admin/products/[id]/route.ts` with new query parameters, `products.manage` permission, and safe error mapping
- [X] T032 [US2] Update `src/components/forms/AdminProductForm.tsx`, `src/components/forms/AdminProductEditForm.tsx`, `src/app/admin/products/page.tsx`, and `src/app/admin/products/[id]/page.tsx` with stock fields, filters, and pagination UI
- [X] T033 [US2] Update storefront product display in `src/components/products/ProductCard.tsx`, `src/app/products/[slug]/page.tsx`, and `src/app/api/products/[slug]/route.ts` to show availability/stock indicators without changing browse behavior

**Checkpoint**: US1 and US2 are independently functional; dashboard and catalog management are demo-ready.

---

## Phase 5: User Story 3 - Order and Customer Management (Priority: P3)

**Goal**: Order Managers/Super Admins review paginated orders and customers, inspect details, update statuses through valid transitions, and retain full history.

**Independent Test**: Place a storefront order, open it in admin, review customer/delivery details, change status through allowed transitions, confirm history and customer order history, and verify invalid transitions are rejected.

### Tests for User Story 3

- [X] T034 [P] [US3] Add unit tests for order transitions, history records, and actor/timestamp capture in `tests/unit/order-history.test.ts`
- [X] T035 [P] [US3] Add Playwright test for order detail/status update and customer history in `tests/e2e/admin-orders-customers.spec.ts`

### Implementation for User Story 3

- [X] T036 [P] [US3] Implement order-history repository and service in `src/server/repositories/order-history.repository.ts` and `src/server/services/order-history.service.ts`
- [X] T037 [US3] Extend `src/server/services/admin-order.service.ts` and `src/server/repositories/order.repository.ts` with filters, pagination, detail projection, and transactional status updates with actor
- [X] T038 [US3] Extend `src/app/api/admin/orders/route.ts`, `src/app/api/admin/orders/[id]/route.ts`, and `src/app/api/admin/orders/[id]/status/route.ts` with `orders.manage` permission and history response fields
- [X] T039 [US3] Update `src/app/admin/orders/page.tsx`, `src/app/admin/orders/[id]/page.tsx`, and `src/components/forms/OrderStatusForm.tsx` with filters, pagination, detail, and history display
- [X] T040 [P] [US3] Implement customer repository and service in `src/server/repositories/customer.repository.ts` and `src/server/services/customer.service.ts` with search/filter and order history
- [X] T041 [US3] Implement customer APIs in `src/app/api/admin/customers/route.ts` and `src/app/api/admin/customers/[id]/route.ts` with `customers.view` permission
- [X] T042 [US3] Implement customer pages and table in `src/app/admin/customers/page.tsx`, `src/app/admin/customers/[id]/page.tsx`, and `src/components/admin/CustomerTable.tsx`
- [X] T043 [US3] Verify storefront checkout compatibility in `src/app/api/checkout/route.ts` and `src/server/services/order.service.ts` after new order/customer fields are introduced

**Checkpoint**: US1–US3 are independently functional; core operations workflow is demo-ready.

---

## Phase 6: User Story 4 - Inventory Control (Priority: P4)

**Goal**: Inventory Managers/Super Admins adjust stock, see low-stock alerts, and review a complete inventory change history.

**Independent Test**: Adjust a product's stock, confirm low-stock alert appears at/below threshold, verify history entry with actor/time/reason, and confirm invalid negative values are rejected.

### Tests for User Story 4

- [X] T044 [P] [US4] Add unit tests for stock adjustment validation, delta calculation, and history completeness in `tests/unit/inventory.test.ts`
- [X] T045 [P] [US4] Add Playwright test for inventory adjust, low-stock alert, and history in `tests/e2e/admin-inventory.spec.ts`

### Implementation for User Story 4

- [X] T046 [P] [US4] Implement inventory repository and service in `src/server/repositories/inventory.repository.ts` and `src/server/services/inventory.service.ts` with transactional adjustment and history writes
- [X] T047 [US4] Implement inventory APIs in `src/app/api/admin/inventory/route.ts`, `src/app/api/admin/inventory/[productId]/route.ts`, and `src/app/api/admin/inventory/[productId]/history/route.ts` with `inventory.manage` permission
- [X] T048 [US4] Implement inventory pages and form in `src/app/admin/inventory/page.tsx`, `src/app/admin/inventory/[productId]/history/page.tsx`, and `src/components/forms/InventoryAdjustmentForm.tsx`
- [X] T049 [US4] Wire low-stock indicators into `src/components/admin/DashboardCards.tsx` and `src/app/admin/page.tsx`
- [X] T050 [US4] Add checkout-time stock validation, decrement, and system-origin `ORDER_PLACED` adjustment in `src/app/api/checkout/route.ts` and `src/server/services/order.service.ts`

**Checkpoint**: US1–US4 are independently functional; catalog, orders, and stock are demo-ready.

---

## Phase 7: User Story 5 - Sales Analytics (Priority: P5)

**Goal**: Authorized managers review revenue totals, order counts, sales trends, and product performance for a selected date range.

**Independent Test**: Select a date range with known orders and verify revenue, trend points, and top-product totals match order data; select an empty range and verify zero/empty state.

### Tests for User Story 5

- [X] T051 [P] [US5] Add unit tests for date filtering, revenue exclusion of cancelled orders, and product-performance grouping in `tests/unit/analytics.test.ts`
- [X] T052 [P] [US5] Add Playwright test for analytics date filtering and empty state in `tests/e2e/admin-analytics.spec.ts`

### Implementation for User Story 5

- [X] T053 [P] [US5] Implement analytics repository and service in `src/server/repositories/analytics.repository.ts` and `src/server/services/analytics.service.ts` for revenue, trends, and top products
- [X] T054 [US5] Implement analytics API in `src/app/api/admin/analytics/route.ts` with `analytics.view` permission and date-range validation
- [X] T055 [US5] Implement analytics page and components in `src/app/admin/analytics/page.tsx`, `src/components/admin/AnalyticsFilters.tsx`, `src/components/admin/SalesTrendChart.tsx`, and `src/components/admin/TopProductsTable.tsx`
- [X] T056 [US5] Reuse analytics aggregation for the dashboard sales summary in `src/server/services/dashboard.service.ts`

**Checkpoint**: US1–US5 are independently functional; reporting is demo-ready.

---

## Phase 8: User Story 6 - Coupons and Discounts (Priority: P6)

**Goal**: Authorized admins create/edit/activate/deactivate coupons with safe percentage/fixed discounts, validity windows, and usage limits.

**Independent Test**: Create percentage and fixed coupons, deactivate/expire/over-limit one, attempt checkout application, and confirm invalid coupons are rejected and fixed discounts never make totals negative.

### Tests for User Story 6

- [X] T057 [P] [US6] Add unit tests for coupon validation, expiry/limit checks, and discount capping in `tests/unit/coupons.test.ts`
- [X] T058 [P] [US6] Add Playwright test for coupon CRUD and checkout application in `tests/e2e/admin-coupons.spec.ts`

### Implementation for User Story 6

- [X] T059 [P] [US6] Implement coupon repository and service in `src/server/repositories/coupon.repository.ts` and `src/server/services/coupon.service.ts` with validation, activation, usage tracking, and order snapshots
- [X] T060 [US6] Implement coupon APIs in `src/app/api/admin/coupons/route.ts` and `src/app/api/admin/coupons/[id]/route.ts` with `coupons.manage` permission
- [X] T061 [US6] Implement coupon pages and UI in `src/app/admin/coupons/page.tsx`, `src/app/admin/coupons/[id]/page.tsx`, `src/components/forms/CouponForm.tsx`, and `src/components/admin/CouponTable.tsx`
- [X] T062 [US6] Integrate single-coupon validation, discount capping, atomic usage increment, and order snapshot into `src/app/api/checkout/route.ts`, `src/server/services/order.service.ts`, and `src/lib/validation.ts`
- [X] T063 [US6] Add the storefront coupon entry field in `src/components/forms/CheckoutForm.tsx` and `src/app/checkout/page.tsx`

**Checkpoint**: US1–US6 are independently functional; promotions are demo-ready.

---

## Phase 9: User Story 7 - Product Review Moderation (Priority: P7)

**Goal**: Authorized admins view, approve, and reject customer reviews so only approved reviews are publicly visible.

**Independent Test**: Submit a review, confirm pending/not public, approve and confirm visibility, reject and confirm hidden, and confirm invalid submissions are rejected with field feedback.

### Tests for User Story 7

- [X] T064 [P] [US7] Add unit tests for review validation and moderation transitions in `tests/unit/reviews.test.ts`
- [X] T065 [P] [US7] Add Playwright test for review submission, moderation, and public visibility in `tests/e2e/admin-reviews.spec.ts`

### Implementation for User Story 7

- [X] T066 [P] [US7] Implement review repository and service in `src/server/repositories/review.repository.ts` and `src/server/services/review.service.ts` with pending-by-default and moderator/time capture
- [X] T067 [US7] Implement customer review submission API in `src/app/api/products/[slug]/reviews/route.ts` with rating/comment validation
- [X] T068 [US7] Implement admin review APIs in `src/app/api/admin/reviews/route.ts` and `src/app/api/admin/reviews/[id]/route.ts` with `reviews.moderate` permission
- [X] T069 [US7] Implement moderation UI in `src/app/admin/reviews/page.tsx`, `src/components/admin/ReviewTable.tsx`, and `src/components/forms/ReviewModerationForm.tsx`
- [X] T070 [US7] Show only approved reviews on `src/app/products/[slug]/page.tsx` and include them in `src/app/api/products/[slug]/route.ts`

**Checkpoint**: All seven user stories are independently functional and demo-ready.

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Final UX, security, documentation, and verification hardening across all stories.

- [X] T071 [P] Add loading, empty, success, and error states across admin pages in `src/app/admin/` and shared components in `src/components/admin/`
- [X] T072 [P] Complete responsive pass for desktop/tablet/mobile in `src/app/admin/` and `src/components/admin/` using `specs/002-advanced-admin-panel/quickstart.md`
- [X] T073 Harden validation, sanitization, and same-origin/CSRF-safe checks in `src/server/guards.ts`, `src/lib/validation.ts`, and admin API routes under `src/app/api/admin/`
- [X] T074 Update `README.md`, `specs/002-advanced-admin-panel/quickstart.md`, and `.env.example` with role descriptions, setup steps, a GitHub/Vercel deployment checklist requiring a persistent hosted `DATABASE_URL`, the ADR-004 deferred provider-switch boundary, and verification commands
- [X] T075 Run full verification gates (`npx tsc --noEmit`, `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`) from `package.json`, record local SQLite results in `specs/002-advanced-admin-panel/quickstart.md`, and note that hosted/Vercel persistence must be re-verified after `DATABASE_URL` configuration
- [X] T076 Run the responsive/manual checklist from `specs/002-advanced-admin-panel/quickstart.md` and record viewport results there

**Verification note (2026-12-21)**: T035–T076 were checked against the code and gates before being ticked. All admin routes use the permissions from the data-model matrix. Unit tests pass 47/47 and Playwright e2e passes 20/20. T076 was done as an automated overflow audit of 20 pages × 3 viewports plus screenshot review; results are recorded in `quickstart.md` §6. Bugs found and fixed during reconciliation are listed in `quickstart.md` §3 (Recorded results).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — **BLOCKS all user stories**
- **User Stories (Phase 3–9)**: All depend on Foundational completion
- **Polish (Phase 10)**: Depends on all desired user stories being complete

### User Story Dependencies

- **US1 (P1)**: Hard dependency only on Foundational. No dependencies on other stories. This is the MVP scope.
- **US2 (P2)**: Hard dependency only on Foundational; soft data dependency on US1 for permission-aware nav/guards.
- **US3 (P3)**: Hard dependency only on Foundational; soft integration with US1 guards and US2 dashboard cards.
- **US4 (P4)**: Hard dependency only on Foundational; soft integration with US2 product fields and US3 checkout order records.
- **US5 (P5)**: Hard dependency only on Foundational; meaningful verification uses order/product data from US2 and US3.
- **US6 (P6)**: Hard dependency only on Foundational; checkout integration uses US3 order flow and US4 stock validation.
- **US7 (P7)**: Hard dependency only on Foundational; public visibility uses US2 product detail pages.

Recommended sequential completion order: **US1 → US2 → US3 → US4 → US5 → US6 → US7**. With multiple developers, US2–US7 can be parallelized after Foundational, given the soft dependencies above.

### Within Each User Story

1. Tests are written first and must fail before implementation
2. Schema/entities come from Foundational (T005–T006)
3. Services/repositories are implemented before endpoints
4. Endpoints are implemented before UI/integration
5. Story checkpoint validates independent behavior before moving on

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel after T005–T006 establish the schema
- All test tasks marked [P] within a story can run in parallel
- Independent service/repository tasks marked [P] within a story can run in parallel
- Different user stories can be assigned to different developers after Foundational completion
- Final polish tasks marked [P] can run in parallel before T075 verification

---

## Parallel Example: User Story 1

```bash
# Tests (parallel)
T016 Add unit tests for permission matrix in tests/unit/permissions.test.ts
T017 Add Playwright role-denial test in tests/e2e/admin-rbac.spec.ts

# Then implementation follows service → endpoint → UI order
```

## Parallel Example: User Story 2

```bash
# Tests (parallel)
T025 Add dashboard unit tests in tests/unit/dashboard.service.test.ts
T026 Add product-management Playwright test in tests/e2e/admin-products.spec.ts

# Services/validation (parallel)
T027 Implement dashboard service/repository
T029 Extend product DTOs and validation

# Then endpoints and UI integration
```

## Parallel Example: User Story 3

```bash
# Tests (parallel)
T034 Add order-history unit tests in tests/unit/order-history.test.ts
T035 Add order/customer Playwright test in tests/e2e/admin-orders-customers.spec.ts

# Services (parallel)
T036 Implement order-history service/repository
T040 Implement customer service/repository

# Then order endpoints, customer endpoints, pages, and checkout check
```

## Parallel Example: User Story 4

```bash
# Tests (parallel)
T044 Add inventory unit tests in tests/unit/inventory.test.ts
T045 Add inventory Playwright test in tests/e2e/admin-inventory.spec.ts

# Then inventory service, APIs, pages, dashboard wiring, checkout decrement
```

## Parallel Example: User Story 5

```bash
# Tests (parallel)
T051 Add analytics unit tests in tests/unit/analytics.test.ts
T052 Add analytics Playwright test in tests/e2e/admin-analytics.spec.ts

# Then analytics service, API, page components, dashboard reuse
```

## Parallel Example: User Story 6

```bash
# Tests (parallel)
T057 Add coupon unit tests in tests/unit/coupons.test.ts
T058 Add coupon Playwright test in tests/e2e/admin-coupons.spec.ts

# Then coupon service, APIs, UI, checkout integration, storefront field
```

## Parallel Example: User Story 7

```bash
# Tests (parallel)
T064 Add review unit tests in tests/unit/reviews.test.ts
T065 Add review Playwright test in tests/e2e/admin-reviews.spec.ts

# Then review service, customer API, admin APIs, moderation UI, public display
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (**critical** — blocks all stories)
3. Complete Phase 3: US1
4. **STOP and VALIDATE**: Run `tests/unit/permissions.test.ts` and `tests/e2e/admin-rbac.spec.ts`
5. Deploy/demo the secure RBAC foundation if ready

### Incremental Delivery

1. Setup + Foundational → shared base ready
2. + US1 → secure role-based access (MVP)
3. + US2 → dashboard and product management
4. + US3 → order and customer management
5. + US4 → inventory control
6. + US5 → sales analytics
7. + US6 → coupons and discounts
8. + US7 → review moderation
9. Polish → production-ready verification and docs

Each increment preserves the existing storefront and adds independently testable value.

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. After Foundational:
   - Developer A: US1 then US2
   - Developer B: US3 then US4
   - Developer C: US5 then US6
   - Developer D: US7 and shared UI components
3. Integrate at each story checkpoint; run full gates at Phase 10

---

## Format Validation

All 76 checklist items use the required format:

`- [ ] T### [P]? [USn]? Description with exact file path`

- Setup, Foundational, and Polish tasks have no `[Story]` label
- Every US-phase task includes `[US1]`–`[US7]`
- `[P]` appears only on tasks with different files and no blocking dependency
- No sample tasks from `tasks-template.md` remain

---

## Notes

- `[P]` tasks = different files, no dependencies on incomplete tasks
- `[Story]` labels map tasks to `spec.md` user stories for traceability
- Tests must fail before implementation
- Commit after each task or logical group
- Stop at each story checkpoint to validate independently
- Avoid cross-story dependencies that break independent testability
- Architecture boundaries: ADR-001 in-place additive extension; ADR-002 server-enforced RBAC plus CSRF-safe mutations; ADR-003 transactional audit/snapshots; ADR-004 local SQLite for development, persistent hosted database for Vercel/production, provider switch and database abstraction out of scope
