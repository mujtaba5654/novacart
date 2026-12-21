# Feature Specification: Advanced Admin Panel

**Feature Branch**: `002-advanced-admin-panel`  
**Created**: 2026-12-19  
**Status**: Draft  
**Input**: User description: "Upgrade the existing NovaCart e-commerce website by adding a complete, production-ready Advanced Admin Panel without rebuilding the existing customer-facing website. The Admin Panel must include: 1. Admin Authentication and Role-Based Access Control: Secure admin login. Super Admin, Product Manager, Order Manager and Inventory Manager roles. Enforce permissions on the server side. 2. Admin Dashboard: Total revenue, orders, customers and products. Recent orders and sales summaries. Low-stock alerts. 3. Product Management: Add, edit, view and delete products. Product images, descriptions, prices, categories and stock. Product search, filtering and pagination. 4. Order Management: View order details and customer information. Update order statuses. Track order history. 5. Inventory Management: Manage stock quantities. Low-stock notifications. Inventory change history. 6. Customer Management: View customer profiles and order history. Search and filter customers. 7. Sales Analytics: Revenue reports. Sales trends and product performance. Date-based filtering. 8. Coupons and Discounts: Create, edit, activate and deactivate coupons. Percentage and fixed-amount discounts. Expiration dates and usage limits. 9. Product Reviews: View, approve and reject customer reviews. Manage review moderation. Important project requirements: Inspect and preserve the existing NovaCart architecture and functionality. Reuse existing technologies, components and database models wherever appropriate. Do not rebuild the project from scratch. Maintain compatibility with Next.js, Prisma and the existing application. Plan for eventual GitHub and Vercel deployment. Ensure production security, validation, error handling and responsive design. Identify any required database changes and backward compatibility concerns. First analyze the existing project and create a detailed feature specification. Do not implement anything yet."

## Current System Baseline (Analyzed)

This specification is grounded in the existing NovaCart implementation (feature `001-novacart-ecommerce`) and extends it without rebuilding it.

- **Preserved storefront flows**: homepage, product listing with search/category filter, product detail, session cart, checkout, order confirmation, customer signup/login/logout.
- **Existing data model**: User (name, email, password hash, role `CUSTOMER`/`ADMIN`), Category, Product (name, slug, description, price, currency, image URL, availability, featured), Order (customer/contact/delivery snapshot, totals, status `PENDING|CONFIRMED|DELIVERED|CANCELLED`), OrderItem (product snapshot, quantity, line total).
- **Existing admin capability**: a single admin role can list/create/edit/delete products and list/view/update order status through protected admin pages and server-side checks.
- **Current gaps relevant to this feature**: only two roles exist; no stock quantities, no low-stock tracking, no order/inventory audit history, no customer management views, no analytics, no coupons, no product reviews, and admin lists lack robust pagination/filtering.
- **Compatibility constraint**: existing customer-facing behavior, routes, and order/product data must continue to work after upgrade.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Secure Role-Based Admin Access (Priority: P1)

An authorized staff member signs in to the admin panel and can only see and perform actions allowed by their assigned role. Unauthorized users and customers cannot access admin data or actions.

**Why this priority**: Security and access control are prerequisites for every other admin capability; without them the panel is unsafe to use.

**Independent Test**: Can be fully tested by signing in as each role and as a regular customer, then confirming allowed pages/actions succeed and disallowed pages/actions are blocked with a clear message.

**Acceptance Scenarios**:

1. **Given** an active Super Admin account, **When** the admin signs in with valid credentials, **Then** the admin reaches the admin dashboard and can access all admin sections.
2. **Given** an active Product Manager account, **When** the admin signs in, **Then** product and inventory sections are available and order/customer/coupon administration actions outside that role are blocked.
3. **Given** an active Order Manager account, **When** the admin signs in, **Then** order and customer sections are available and product/inventory configuration actions outside that role are blocked.
4. **Given** an active Inventory Manager account, **When** the admin signs in, **Then** inventory sections are available and unrelated administrative actions outside that role are blocked.
5. **Given** a signed-in customer or signed-out visitor, **When** they attempt to open an admin page or perform an admin action directly, **Then** the system denies access and does not expose protected data.
6. **Given** an admin account that is deactivated, **When** the person attempts to sign in or use an existing session, **Then** access is denied.

---

### User Story 2 - Operations Dashboard and Product Management (Priority: P2)

A Product Manager or Super Admin uses the dashboard to understand store health and manages the product catalog, including stock-related product details, so the storefront stays accurate.

**Why this priority**: Accurate catalog data and day-to-day visibility are the core operational value of the admin panel.

**Independent Test**: Can be fully tested by signing in as a Product Manager, reviewing dashboard metrics/alerts, creating/editing/deleting a product with image/price/category/stock, and confirming storefront and admin list results reflect the changes.

**Acceptance Scenarios**:

1. **Given** existing store data, **When** an authorized admin opens the dashboard, **Then** they see total revenue, total orders, total customers, total products, recent orders, a sales summary, and low-stock alerts.
2. **Given** an authorized admin on product management, **When** they create a valid product with name, description, price, category, image, and stock quantity, **Then** the product is saved and appears in admin results and storefront browsing according to its availability.
3. **Given** an existing product, **When** an authorized admin edits its details, **Then** the updated details are shown consistently in admin and storefront views.
4. **Given** an existing product, **When** an authorized admin deletes it, **Then** the system prevents deletion that would break historical order records and offers a safe alternative (mark unavailable) while allowing deletion when no historical dependency exists.
5. **Given** a large catalog, **When** an admin searches, filters, or moves between pages, **Then** the product list shows matching results with clear pagination and no duplicate/missing items across pages.

---

### User Story 3 - Order and Customer Management (Priority: P3)

An Order Manager or Super Admin reviews orders and customers, updates order progress, and can see the full history needed to support customers.

**Why this priority**: Order handling is the primary post-purchase workflow and directly affects customer trust.

**Independent Test**: Can be fully tested by placing a storefront order, opening it in admin, reviewing customer/order details, changing status through allowed steps, and confirming the status history and customer order history are recorded.

**Acceptance Scenarios**:

1. **Given** placed orders, **When** an authorized admin opens order management, **Then** they see a paginated, filterable list with order reference, date, customer, total, and current status.
2. **Given** an order, **When** an authorized admin opens its detail view, **Then** they see customer contact/delivery information, line items, totals, and current status.
3. **Given** an order in an allowed transition state, **When** an authorized admin updates its status, **Then** the new status is saved and an order history entry records who changed it, when, and the previous/new status.
4. **Given** an invalid or out-of-sequence status change, **When** an admin attempts it, **Then** the system rejects the change with a clear explanation and preserves the current status.
5. **Given** registered customers, **When** an authorized admin searches or filters customers, **Then** they can view a customer profile and that customer's order history.

---

### User Story 4 - Inventory Control (Priority: P4)

An Inventory Manager or Super Admin keeps stock accurate, receives low-stock warnings, and can review stock changes over time.

**Why this priority**: Stock accuracy prevents overselling and supports purchasing/fulfillment decisions.

**Independent Test**: Can be fully tested by adjusting stock for a product, confirming low-stock alerts appear when threshold is crossed, and verifying each change is recorded in inventory history.

**Acceptance Scenarios**:

1. **Given** a product with a stock quantity, **When** an authorized admin updates stock, **Then** the new quantity is saved and visible in inventory and product views.
2. **Given** a product whose stock falls at or below its low-stock threshold, **When** an authorized admin views dashboard or inventory alerts, **Then** the product appears in low-stock notifications.
3. **Given** a stock change, **When** it is saved, **Then** the system records an inventory history entry including product, previous quantity, new quantity, change amount, reason/note (when provided), actor, and time.
4. **Given** an invalid stock value (negative or non-numeric), **When** an admin submits it, **Then** the system rejects it with a field-level error.

---

### User Story 5 - Sales Analytics (Priority: P5)

A Super Admin or authorized manager reviews sales performance over a selected date range to understand revenue and product performance.

**Why this priority**: Analytics supports business decisions but depends on reliable order/catalog data from earlier stories.

**Independent Test**: Can be fully tested by selecting a date range with known orders and confirming revenue totals, trend points, and top-product results match the underlying order data.

**Acceptance Scenarios**:

1. **Given** orders in the system, **When** an authorized admin opens sales analytics, **Then** they see revenue totals, order totals, and a sales trend summary for the selected period.
2. **Given** a date range filter, **When** the admin applies it, **Then** all analytics figures update to include only records within that range.
3. **Given** products with sales, **When** the admin views product performance, **Then** products are ranked by units sold and revenue with clear totals.
4. **Given** a period with no sales, **When** the admin views analytics, **Then** the system shows an empty/zero state rather than an error.

---

### User Story 6 - Coupons and Discounts (Priority: P6)

A Super Admin or authorized marketing-capable admin creates and manages coupons so promotions can be controlled safely.

**Why this priority**: Promotions add business value but are lower risk to deliver after core operations are stable.

**Independent Test**: Can be fully tested by creating percentage and fixed-amount coupons, activating/deactivating them, setting expiration/usage limits, and confirming invalid or expired coupons cannot be applied.

**Acceptance Scenarios**:

1. **Given** an authorized admin, **When** they create a coupon with code, discount type, value, start/end dates, and usage limit, **Then** the coupon is saved with a clear active/inactive status.
2. **Given** an existing coupon, **When** an authorized admin edits or deactivates it, **Then** future use reflects the updated rules immediately.
3. **Given** an expired, inactive, or over-limit coupon, **When** someone attempts to apply it, **Then** the system rejects it with a clear reason.
4. **Given** a fixed-amount discount greater than the order subtotal, **When** pricing is calculated, **Then** the discount is capped so the order total never goes below zero.

---

### User Story 7 - Product Review Moderation (Priority: P7)

An authorized admin reviews customer-submitted product reviews and approves or rejects them so only appropriate reviews are visible.

**Why this priority**: Review moderation improves trust and content quality but is not required for core store operations.

**Independent Test**: Can be fully tested by submitting a product review, confirming it is pending and not publicly visible, then approving/rejecting it and confirming visibility changes accordingly.

**Acceptance Scenarios**:

1. **Given** a customer-submitted review, **When** an authorized admin opens review moderation, **Then** they see pending and previously moderated reviews with product, reviewer, rating, comment, and date.
2. **Given** a pending review, **When** an admin approves it, **Then** the review becomes publicly visible on the related product.
3. **Given** a pending or approved review, **When** an admin rejects it, **Then** the review is not publicly visible and its moderation status is recorded.
4. **Given** a review with missing or invalid required fields, **When** submission is attempted, **Then** the system rejects it with clear validation feedback.

---

### Edge Cases

- An admin with no permission for a section tries to access its URL or submit its action directly; the system denies access server-side and shows an access-denied state.
- A session expires while an admin is editing a form; the system prevents the protected action and prompts sign-in without losing the user's understanding of what failed.
- Two admins update the same order/product at nearly the same time; the system preserves data integrity and shows the latest saved state.
- Stock is reduced to zero; storefront purchasing behavior follows availability rules and low-stock/out-of-stock indicators update.
- A product referenced by historical orders is deleted; historical order details remain intact and the system prevents destructive deletion.
- A coupon code is duplicated, contains invalid characters, or has an end date before start date; validation rejects it.
- A fixed discount exceeds subtotal or a percentage exceeds 100%; validation/capping rules prevent invalid totals.
- Analytics date range is invalid (end before start) or has no data; the system shows a clear message/empty state.
- Review submission includes profanity/spam-like repeated content or missing rating; it is rejected or held for moderation according to validation rules and never auto-published.
- Existing legacy `ADMIN` accounts and existing orders/products remain usable after the upgrade.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST preserve all existing customer-facing NovaCart behaviors (browse, search/filter, product detail, cart, checkout, signup/login) while adding the admin panel.
- **FR-002**: System MUST require authenticated admin access for all admin panel pages and admin data-changing actions.
- **FR-003**: System MUST enforce role-based permissions on the server side for every admin view and action, not only in navigation.
- **FR-004**: System MUST support these admin roles with least-privilege defaults: Super Admin (full access), Product Manager (products, categories, inventory, reviews), Order Manager (orders, customer order support, coupon management), Inventory Manager (inventory and stock visibility/updates).
- **FR-005**: System MUST allow Super Admins to assign and change admin roles and active/inactive status for staff accounts.
- **FR-006**: System MUST prevent deactivated or unauthorized accounts from accessing admin functions.
- **FR-007**: System MUST provide an admin dashboard showing total revenue, total orders, total customers, total products, recent orders, sales summary for a selected period, and low-stock alerts.
- **FR-008**: System MUST allow authorized admins to create, view, edit, and delete products, including name, description, price, category, image, stock quantity, availability, and featured status.
- **FR-009**: System MUST support product search, category/status filtering, and pagination in admin product management.
- **FR-010**: System MUST validate product data (required fields, positive price, non-negative stock, valid category, valid image reference) before saving.
- **FR-011**: System MUST prevent product deletion that would orphan historical order records and provide a non-destructive alternative.
- **FR-012**: System MUST allow authorized admins to view orders with pagination and filters (status, date range, and search by order reference/customer).
- **FR-013**: System MUST show order detail including customer information, delivery information, line items, totals, timestamps, and current status.
- **FR-014**: System MUST allow authorized admins to update order status only through valid transitions and MUST record each status change in order history.
- **FR-015**: System MUST provide inventory management for viewing and adjusting product stock quantities and low-stock thresholds.
- **FR-016**: System MUST generate low-stock notifications when available stock is at or below the configured threshold.
- **FR-017**: System MUST record inventory change history for every stock adjustment, including before/after quantity, delta, actor, time, and reason/note.
- **FR-018**: System MUST provide customer management views with search/filter and customer profile details including order history.
- **FR-019**: System MUST provide sales analytics with revenue totals, order counts, sales trends, and product performance for a selectable date range.
- **FR-020**: System MUST calculate analytics from completed revenue-recognized orders using consistent business rules and exclude cancelled orders from revenue totals.
- **FR-021**: System MUST allow authorized admins to create, edit, activate, deactivate, and view coupons with code, discount type (percentage or fixed amount), value, start/end dates, usage limit, and usage count.
- **FR-022**: System MUST validate coupon rules and prevent invalid coupon application (inactive, expired, not started, over limit, invalid code, or invalid discount value).
- **FR-023**: System MUST allow customers to submit product reviews and store them as pending moderation; reviews MUST NOT be publicly visible until approved.
- **FR-024**: System MUST allow authorized admins to view, approve, and reject product reviews and record moderation status.
- **FR-025**: System MUST provide clear loading, empty, success, and error states for all admin screens and actions.
- **FR-026**: System MUST validate and sanitize all admin-submitted data and return user-friendly field-level errors.
- **FR-027**: System MUST protect admin actions against unauthorized cross-site requests and ensure sensitive operations are auditable.
- **FR-028**: System MUST keep admin interfaces responsive and usable on desktop, tablet, and mobile screen sizes.
- **FR-029**: System MUST maintain backward compatibility for existing users, products, categories, orders, and order items.
- **FR-030**: System MUST support deployment with environment-based configuration and no secrets committed to source control.

### Data Changes & Backward Compatibility *(mandatory)*

- **DC-001**: Extend the User record to support admin role differentiation (Super Admin, Product Manager, Order Manager, Inventory Manager, Customer) and an active/inactive status. Existing `ADMIN` users MUST be treated as Super Admins; existing `CUSTOMER` users remain customers.
- **DC-002**: Extend Product records with stock quantity (non-negative integer, default 0 for new products) and low-stock threshold (non-negative integer, default 5). Existing products MUST receive safe defaults that do not hide them from the storefront.
- **DC-003**: Add an Order Status History record linked to Order to store previous status, new status, actor, and timestamp for every status change. Existing orders require no backfilled history beyond their current status.
- **DC-004**: Add an Inventory Adjustment record linked to Product (and actor) to store before quantity, after quantity, delta, reason/note, and timestamp.
- **DC-005**: Add a Coupon record (code, type, value, starts/ends, usage limit/count, active flag, creator, timestamps) and an optional order-to-coupon association/discount snapshot for orders where a coupon is applied.
- **DC-006**: Add a Product Review record linked to Product and optionally User (reviewer name, rating, comment, status pending/approved/rejected, moderation actor/time, timestamps).
- **DC-007**: Additive data changes MUST be backward compatible: existing rows remain valid, existing storefront queries continue to work, and migrations must not require destructive data loss.
- **DC-008**: The existing local-development database workflow must remain functional; production deployment must support a hosted persistent database configuration through environment settings.

### Key Entities *(include if feature involves data)*

- **Admin User**: A staff account with name, email, role, active status, and audit metadata; determines permitted admin actions.
- **Customer Profile**: A registered customer identity with contact details and associated order history.
- **Product**: Catalog item with description, pricing, imagery, category, availability, stock quantity, and low-stock threshold.
- **Inventory Adjustment**: A stock change record capturing product, previous/new quantity, delta, reason, actor, and time.
- **Order**: A placed purchase with customer/delivery snapshot, line items, totals, payment/discount snapshot, status, and timestamps.
- **Order Status History**: An audit record of each order status transition.
- **Coupon**: A promotion rule with code, discount type/value, validity window, usage limits, active status, and usage tracking.
- **Product Review**: Customer feedback for a product with rating, comment, moderation status, and timestamps.
- **Sales Summary**: A time-bounded aggregate view of revenue, order counts, trends, and product performance derived from order records.

### Assumptions

- Existing `ADMIN` accounts are migrated/treated as Super Admin to preserve current access.
- Order Managers can manage coupons because promotions directly affect order outcomes; Super Admin can also manage coupons.
- Product Managers can moderate product reviews because reviews are product content; Super Admin can also moderate reviews.
- Revenue totals include non-cancelled placed orders (pending/confirmed/delivered) unless a future business rule states otherwise; cancelled orders are excluded from revenue.
- Low-stock default threshold is 5 units when not specified; admins can adjust per product.
- Stock is decremented when an order is successfully placed and restored only by an explicit inventory adjustment or future cancellation workflow (cancellation stock-restoration is recorded as an inventory adjustment when performed).
- Coupon application in checkout is limited to a single coupon per order; if storefront coupon entry is not yet present, admin-side coupon management and validation rules are still delivered and ready for storefront integration.
- Product images continue to use image references/URLs; uploading binary files to managed storage is a follow-up enhancement if needed.
- Customer management covers registered customer accounts and order contact records visible to authorized staff; it does not include customer password resets by admins.
- The system remains a single NovaCart web application using the existing project structure and tooling.

### Dependencies

- Existing NovaCart storefront, authentication, product, and order flows remain the baseline.
- Existing environment-based configuration for secrets and database connection.
- A persistent database available in deployment environments for admin data/history.
- Role/permission matrix agreed as defined in FR-004.

### Out of Scope

- Rebuilding the storefront or changing its visual brand beyond necessary admin links.
- Real payment gateway, refunds, chargebacks, or tax/shipping engines.
- Multi-warehouse inventory, supplier purchasing, or shipment carrier integrations.
- Customer self-service order tracking portal beyond existing confirmation behavior.
- Automated fraud detection or advanced marketing automation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of admin pages and admin actions are inaccessible to unauthorized users and inaccessible to roles without permission in acceptance testing.
- **SC-002**: Authorized admins can create or update a product (including stock and image reference) in under 2 minutes.
- **SC-003**: Authorized admins can locate a specific order or customer using search/filter within 30 seconds for datasets up to 1,000 records.
- **SC-004**: 100% of order status changes and inventory adjustments create a corresponding history record with actor and timestamp.
- **SC-005**: Dashboard and analytics totals match verified order data for a selected date range with no calculation discrepancies in test scenarios.
- **SC-006**: 95% of valid admin form submissions complete successfully on the first attempt without system error.
- **SC-007**: All admin pages render usable layouts and complete primary tasks on desktop, tablet, and mobile viewport checks.
- **SC-008**: Existing storefront purchase flow continues to pass regression tests after the admin upgrade.
- **SC-009**: Zero secrets are committed to source control, and deployment configuration can be completed using environment settings only.
