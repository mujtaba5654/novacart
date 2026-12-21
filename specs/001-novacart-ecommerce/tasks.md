# Tasks: NovaCart E-Commerce Website

**Input**: Design documents from `/specs/001-novacart-ecommerce/`  
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/, quickstart.md

**Tests**: Test tasks are included because the implementation plan and research explicitly define Vitest and Playwright verification gates.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/`, `prisma/` at repository root (per `plan.md`)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Initialize Next.js 14+ App Router project with TypeScript in `src/app/layout.tsx` and `src/app/page.tsx`
- [X] T002 [P] Configure TypeScript paths and strict mode in `tsconfig.json`
- [X] T003 [P] Configure Tailwind CSS and global styles in `tailwind.config.ts` and `src/styles/globals.css`
- [X] T004 [P] Configure ESLint using `eslint.config.mjs` and add lint/format npm scripts in `package.json`
- [X] T005 [P] Add Prisma, bcryptjs, Vitest, and Playwright dependencies in `package.json`
- [X] T006 [P] Create `.env.example` with placeholders for `DATABASE_URL`, `SESSION_SECRET`, and seeded admin credentials
- [X] T007 [P] Add npm scripts for `dev`, `build`, `start`, `test`, `test:e2e`, `db:generate`, `db:migrate`, and `db:seed` in `package.json`
- [X] T008 Create source directories `src/app/api/`, `src/components/`, `src/lib/`, `src/server/`, `prisma/`, `tests/unit/`, and `tests/e2e/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T009 Define `User`, `Category`, `Product`, `Order`, and `OrderItem` models with relations and enums in `prisma/schema.prisma`
- [X] T010 [P] Add Prisma client singleton in `src/lib/db.ts`
- [X] T011 [P] Create initial migration for SQLite in `prisma/migrations/`
- [X] T012 [P] Create seed script with categories, sample products, and one admin account in `prisma/seed.ts`
- [X] T013 [P] Implement shared form/input validation helpers for email, password, phone, address, and positive price in `src/lib/validation.ts`
- [X] T014 [P] Implement signed session cookie helpers (create/read/clear) using `SESSION_SECRET` in `src/lib/auth.ts`
- [X] T015 [P] Implement `requireUser` and `requireAdmin` server guards in `src/server/guards.ts`
- [X] T016 Implement browser-session cart storage helpers (add, update quantity, remove, list, clear) in `src/lib/cart.ts`
- [X] T017 [P] Implement cart line total and cart total calculation helpers in `src/lib/orders.ts`
- [X] T018 [P] Create reusable UI primitives (Button, Input, EmptyState, ErrorState) in `src/components/ui/`
- [X] T019 [P] Create Header/Footer/Nav layout with Home, Shop, Cart, and Account/Login links in `src/components/layout/`
- [X] T020 Wire root layout to Header/Footer and global styles in `src/app/layout.tsx`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Browse and Purchase Products (Priority: P1) 🎯 MVP

**Goal**: A visitor can browse/search/filter products, view details, manage a cart, and place an order with confirmation.

**Independent Test**: Start at homepage -> Shop -> search/filter -> product detail -> add to cart -> update quantity -> checkout -> confirmation, with empty/invalid states verified.

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T021 [P] [US1] Unit tests for cart totals and same-product quantity merge in `tests/unit/cart.test.ts`
- [X] T022 [P] [US1] Unit tests for checkout/order validation and total recalculation in `tests/unit/orders.test.ts`
- [X] T023 [P] [US1] E2E smoke test for browse-to-checkout flow in `tests/e2e/browse-to-checkout.spec.ts`

### Implementation for User Story 1

- [X] T024 [US1] Implement product repository read methods (list/filter/search/detail/by-slug/categories) in `src/server/repositories/product.repository.ts`
- [X] T025 [US1] Implement product service applying search/category/featured/limit/offset rules in `src/server/services/product.service.ts`
- [X] T026 [US1] Implement `GET /api/products` route handler per `contracts/products.md` in `src/app/api/products/route.ts`
- [X] T027 [US1] Implement `GET /api/products/[slug]` route handler in `src/app/api/products/[slug]/route.ts`
- [X] T028 [US1] Implement `GET /api/categories` route handler in `src/app/api/categories/route.ts`
- [X] T029 [US1] Build homepage with brand, featured products, and navigation per FR-001 in `src/app/page.tsx`
- [X] T030 [US1] Build product listing page with cards, search input, category filter, and empty state in `src/app/products/page.tsx`
- [X] T031 [P] [US1] Create ProductCard component in `src/components/products/ProductCard.tsx`
- [X] T032 [P] [US1] Create ProductGrid component in `src/components/products/ProductGrid.tsx`
- [X] T033 [P] [US1] Create search/category Filters component in `src/components/products/Filters.tsx`
- [X] T034 [US1] Build product detail page with full details and unavailable handling in `src/app/products/[slug]/page.tsx`
- [X] T035 [US1] Implement add-to-cart action from listing/detail with visible cart count in `src/app/products/[slug]/page.tsx` and `src/app/products/page.tsx`
- [X] T036 [US1] Build cart page with line totals, quantity controls, remove action, and cart total in `src/app/cart/page.tsx`
- [X] T037 [P] [US1] Create CartItemRow component in `src/components/cart/CartItemRow.tsx`
- [X] T038 [P] [US1] Create CartSummary component in `src/components/cart/CartSummary.tsx`
- [X] T039 [US1] Implement order repository create methods (order + order items atomically) in `src/server/repositories/order.repository.ts`
- [X] T040 [US1] Implement checkout service with server-side price/availability revalidation and total calculation in `src/server/services/order.service.ts`
- [X] T041 [US1] Implement `POST /api/checkout` route handler per `contracts/checkout.md` in `src/app/api/checkout/route.ts`
- [X] T042 [US1] Build checkout form collecting name, email, phone, and delivery address with field-level errors in `src/components/forms/CheckoutForm.tsx`
- [X] T043 [US1] Build checkout page with empty-cart guard and order confirmation view in `src/app/checkout/page.tsx`
- [X] T044 [US1] Add empty/error/loading states to product list, cart, and checkout submission per FR-019 in relevant files under `src/app/products/`, `src/app/cart/`, and `src/app/checkout/`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Customer Account Access (Priority: P2)

**Goal**: A visitor can sign up, log in, see logged-in state, and log out; invalid/duplicate cases are handled.

**Independent Test**: Sign up with valid details -> log out -> log back in -> verify nav state; verify duplicate email and wrong password errors.

### Tests for User Story 2

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T045 [P] [US2] Unit tests for account validation and duplicate-email error mapping in `tests/unit/auth.test.ts`
- [X] T046 [P] [US2] E2E smoke test for signup/login/logout in `tests/e2e/account-access.spec.ts`

### Implementation for User Story 2

- [X] T047 [US2] Implement user repository (findByEmail, createCustomer, emailExists) in `src/server/repositories/user.repository.ts`
- [X] T048 [US2] Implement user service with bcryptjs hashing, password check, and role defaulting in `src/server/services/user.service.ts`
- [X] T049 [US2] Implement `POST /api/auth/signup` route handler per `contracts/auth.md` in `src/app/api/auth/signup/route.ts`
- [X] T050 [US2] Implement `POST /api/auth/login` route handler in `src/app/api/auth/login/route.ts`
- [X] T051 [US2] Implement `POST /api/auth/logout` and `GET /api/auth/me` route handlers in `src/app/api/auth/logout/route.ts` and `src/app/api/auth/me/route.ts`
- [X] T052 [US2] Build signup form with name, email, password, confirm password, and field errors in `src/components/forms/SignupForm.tsx`
- [X] T053 [US2] Build login form with generic invalid-credentials error in `src/components/forms/LoginForm.tsx`
- [X] T054 [US2] Build signup page in `src/app/signup/page.tsx`
- [X] T055 [US2] Build login page in `src/app/login/page.tsx`
- [X] T056 [US2] Update Header/Nav to show logged-in state and logout action from `/api/auth/me` in `src/components/layout/Header.tsx`

**Checkpoint**: At this point, User Story 2 should be fully functional and testable independently

---

## Phase 5: User Story 3 - Admin Manages Catalog and Orders (Priority: P3)

**Goal**: An administrator can manage products and orders while non-admins are blocked.

**Independent Test**: Admin login -> dashboard -> create/edit/delete product (verify storefront) -> view order and update status -> verify non-admin is denied.

### Tests for User Story 3

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T057 [P] [US3] E2E smoke test for admin product create and visibility in `tests/e2e/admin-product-create.spec.ts`
- [X] T058 [P] [US3] Unit tests for order status transition rules in `tests/unit/order-status.test.ts`

### Implementation for User Story 3

- [X] T059 [US3] Build admin dashboard shell with product/order navigation in `src/app/admin/page.tsx`
- [X] T060 [US3] Implement admin product service (create/update/delete/list/get) with validation in `src/server/services/admin-product.service.ts`
- [X] T061 [US3] Implement admin API routes for products per `contracts/admin-products.md` under `src/app/api/admin/products/`
- [X] T062 [US3] Build admin product list/create form in `src/app/admin/products/page.tsx`
- [X] T063 [US3] Build admin product edit/delete view in `src/app/admin/products/[id]/page.tsx`
- [X] T064 [US3] Implement admin order service (list/get/status update with transition rules) in `src/server/services/admin-order.service.ts`
- [X] T065 [US3] Implement admin API routes for orders per `contracts/checkout.md` under `src/app/api/admin/orders/`
- [X] T066 [US3] Build admin order list with status and summary in `src/app/admin/orders/page.tsx`
- [X] T067 [US3] Build admin order detail/status update view in `src/app/admin/orders/[id]/page.tsx`
- [X] T068 [US3] Apply `requireAdmin` guard to admin pages and API routes in `src/server/guards.ts` and relevant files under `src/app/admin/` and `src/app/api/admin/`

**Checkpoint**: At this point, User Story 3 should be fully functional and testable independently

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T069 [P] Responsive polish for header/list/cart/checkout/admin layouts across desktop/tablet/mobile in `src/components/layout/` and relevant `src/app/` pages
- [X] T070 [P] Accessibility and UX polish (labels, focus states, contrast, button states) in `src/components/ui/` and forms under `src/components/forms/`
- [X] T071 [P] Run and fix unit tests (`npm run test`) and e2e smoke tests (`npm run test:e2e`) per `quickstart.md`
- [X] T072 [P] Run and fix `npm run lint` and `npm run build` gates
- [X] T073 [P] Verify quickstart flows end-to-end against `quickstart.md` and update docs if needed in `README.md` and `specs/001-novacart-ecommerce/quickstart.md`
- [X] T074 [P] Confirm no secrets are committed and `.env.example` contains placeholders only

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - **BLOCKS all user stories**
- **User Stories (Phase 3-5)**: Depend on Foundational phase completion
- **Polish (Final)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - no dependencies on other stories (MVP)
- **User Story 2 (P2)**: Can start after Foundational - independent; enhances Header/Nav but does not block US1
- **User Story 3 (P3)**: Can start after Foundational - uses admin guard from Phase 2; order views depend on US1 order data existing but can be developed with seeded/sample data

### Within Each User Story

- Tests (if included) MUST be written and FAIL before implementation
- Pure helpers/types before services; services before route handlers; route handlers before UI pages
- Story complete before moving to next priority (unless parallel staffed)

### Parallel Opportunities

- All tasks marked **[P]** in a phase can run in parallel (different files, no incomplete dependencies)
- After Foundational: US1, US2, and US3 can be worked on in parallel by different team members
- Within US1: T021/T022/T023 tests; T031/T032/T033 product UI; T037/T038 cart UI are parallel groups

---

## Parallel Example: User Story 1

```bash
# Launch all US1 tests together first (must fail):
Task: "Unit tests for cart totals in tests/unit/cart.test.ts"
Task: "Unit tests for checkout totals in tests/unit/orders.test.ts"
Task: "E2E smoke test in tests/e2e/browse-to-checkout.spec.ts"

# Launch product UI components together:
Task: "ProductCard in src/components/products/ProductCard.tsx"
Task: "ProductGrid in src/components/products/ProductGrid.tsx"
Task: "Filters in src/components/products/Filters.tsx"

# Launch cart UI components together:
Task: "CartItemRow in src/components/cart/CartItemRow.tsx"
Task: "CartSummary in src/components/cart/CartSummary.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Run US1 tests and browse-to-checkout quickstart flow
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational -> Foundation ready
2. Add US1 -> Test independently -> Deploy/Demo (MVP!)
3. Add US2 -> Test independently -> Deploy/Demo
4. Add US3 -> Test independently -> Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (browse-to-purchase)
   - Developer B: User Story 2 (accounts)
   - Developer C: User Story 3 (admin)
3. Stories complete and integrate independently

---

## Notes

- **[P]** tasks = different files, no dependencies
- **[Story]** label maps task to specific user story for traceability
- Tests are included because `plan.md`/`research.md` define Vitest + Playwright verification gates
- Each user story is independently completable and testable
- Verify tests fail before implementing (red -> green -> refactor)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same-file conflicts, cross-story dependencies that break independence
