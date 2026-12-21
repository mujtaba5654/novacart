# Research: NovaCart E-Commerce Website

**Branch**: `001-novacart-ecommerce` | **Date**: 2026-12-18  
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Purpose

Resolve technical context decisions for the NovaCart spec. The repository has no existing
application code or established stack, so choices prioritize a practical, manageable student-project
implementation that satisfies the constitution (simplicity, smallest viable change, no secrets in
source, verifiable acceptance).

## Decisions

### 1. Application Architecture

- **Decision**: Single full-stack web application using Next.js (App Router) with TypeScript.
- **Rationale**: One project covers storefront pages, admin pages, and server-side data operations
  without coordinating separate frontend/backend deployments. Next.js file-based routing maps
  directly to the spec's pages (home, shop, product detail, cart, checkout, login, signup, admin).
  TypeScript catches contract/data-shape errors early, supporting Constitution Principle III.
- **Alternatives considered**:
  - Separate React (Vite) frontend + Express API: workable but doubles project setup, CORS/config,
    and dev workflow for no student-project benefit.
  - Plain static HTML/CSS/JS: too limited for auth, order persistence, and admin CRUD.
  - PHP/Laravel or Django: viable, but adds a second language/runtime ecosystem; JS/TS keeps a
    single toolchain.

### 2. Styling and Responsiveness

- **Decision**: Tailwind CSS with mobile-first responsive layouts.
- **Rationale**: Enables fast, consistent, responsive UI without a large custom CSS architecture.
  Utility classes keep styling close to markup, reducing context switching for a small team/student.
- **Alternatives considered**:
  - CSS Modules / plain CSS: fine, but slower to iterate on a full multi-page responsive UI.
  - UI component kit (shadcn/MUI): can speed up forms/tables, but adds dependency/config surface;
    may be used selectively if needed (recorded as optional, not required).

### 3. Data Persistence

- **Decision**: SQLite database accessed through Prisma ORM; seed script provides initial categories,
  products, and an admin account.
- **Rationale**: SQLite is file-based, zero-ops, and runs locally with no external database service,
  which fits "practical and manageable." Prisma provides typed schema/migrations and prevents ad-hoc
  SQL string handling. Satisfies product/order/account persistence required by the spec.
- **Alternatives considered**:
  - JSON file storage: simplest for reads, but fragile for concurrent writes and order/account
    integrity.
  - PostgreSQL/MySQL: more production-like, but unnecessary setup/hosting burden for a student demo.
  - In-memory only: loses data on restart; fails persistence expectations.

### 4. Cart Persistence

- **Decision**: Persist cart in browser storage (client-side) keyed for the current browser session;
  store product id, selected quantity, and a price snapshot for display, but re-validate product
  availability/price against server data at checkout.
- **Rationale**: Meets FR-007 (persist across page navigation within the same browsing session)
  without requiring server-side cart tables for guest users. Re-validation at checkout handles stale
  or unavailable products (edge case).
- **Alternatives considered**:
  - Server-side cart table: supports cross-device carts, but adds auth/session complexity beyond
    scope.
  - Cookie-only cart: size limits and awkward encoding for item lists.

### 5. Authentication and Authorization

- **Decision**: Simple credential-based auth with email + password; passwords hashed with bcryptjs;
  signed session cookie for authenticated state; role field (`customer` | `admin`) on account.
- **Rationale**: Covers FR-012 to FR-015 with minimal dependencies. bcryptjs avoids plaintext
  passwords (Constitution security constraint). Role-based check protects admin routes/server
  actions. Admin account is seeded during setup (per assumption).
- **Alternatives considered**:
  - NextAuth/Auth.js: robust, but adds provider/config complexity for a single credential flow.
  - OAuth/SSO: out of scope and requires external credentials.
  - No auth: conflicts with spec requirements for login/signup/admin.

### 6. Checkout and Orders

- **Decision**: Checkout submits a server-validated order placement request. On success, create an
  Order + OrderItems, store contact/delivery fields, clear cart, and show confirmation with order
  reference. No real payment gateway.
- **Rationale**: Directly satisfies spec assumption ("Payment is captured as a checkout/order
  placement request only") and FR-008/010/011. Storing order items with price-at-purchase preserves
  order history if product prices change later.
- **Alternatives considered**:
  - Stripe/payment gateway sandbox: realistic but adds external keys/setup beyond student scope.
  - Client-only "fake" confirmation with no stored order: would break admin order management.

### 7. Search and Category Filter

- **Decision**: Server-backed product query with `q` (keyword) and `category` filter parameters;
  keyword matches name/description (case-insensitive). UI updates results via navigation/query state.
- **Rationale**: Keeps catalog as source of truth (Principle IV) and works with seeded SQLite data.
  Simple query parameters are bookmarkable and easy to test.
- **Alternatives considered**:
  - Client-only filtering: fine for tiny demos, but diverges from real data flow and breaks as
    catalog grows.
  - Full-text search engine: unnecessary for <100 products.

### 8. Testing Strategy

- **Decision**: Minimal automated tests focused on spec acceptance: Vitest for unit/logic tests
  (cart totals, validation rules, order total calculation) and Playwright for one or two critical
  smoke flows (browse-to-checkout, admin product create). Manual checklist for responsive/UX checks.
- **Rationale**: Satisfies Constitution Principle III (verifiable acceptance) without over-investing
  in test infrastructure for a student project. Logic tests cover SC-004/SC-005 risk areas.
- **Alternatives considered**:
  - No automated tests: conflicts with constitution verifiability expectation.
  - Full e2e coverage for every scenario: higher cost than value for this scope.

### 9. Environment and Secrets

- **Decision**: `.env` for secrets/config (session secret, database URL, seeded admin credentials for
  local setup); provide `.env.example` with placeholder values; never commit real secrets.
- **Rationale**: Required by Constitution Principle IV and Quality & Security Constraints.
- **Alternatives considered**:
  - Hardcoded secrets: prohibited.

## Resolved Technical Context Items

All Technical Context fields are resolved; no `NEEDS CLARIFICATION` markers remain.

| Item | Resolution |
|------|------------|
| Language/Version | TypeScript 5.x, Node.js 20+ LTS |
| Primary Dependencies | Next.js (App Router), React, Tailwind CSS, Prisma, bcryptjs |
| Storage | SQLite via Prisma; browser storage for cart session |
| Testing | Vitest (unit/logic) + Playwright (critical smoke flows) |
| Target Platform | Modern web browsers (desktop/tablet/mobile) |
| Project Type | Single full-stack web application |
| Performance Goals | <2s local page load; immediate cart updates; 100+ products |
| Constraints | No real payments; no external services; .env secrets; single currency USD |
| Scale/Scope | Student demo; ~8 views; <100 products; single admin |
