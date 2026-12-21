# Contract: Authentication & Accounts

**Branch**: `001-novacart-ecommerce` | **Date**: 2026-12-18

## Purpose

Defines customer signup/login/logout and admin role enforcement operations.

## Data Types

### AccountInput

```json
{
  "name": "string",
  "email": "string",
  "password": "string"
}
```

### AccountSummary

```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "role": "CUSTOMER | ADMIN"
}
```

### ErrorResponse

```json
{
  "error": {
    "code": "VALIDATION_ERROR | INVALID_CREDENTIALS | EMAIL_IN_USE | FORBIDDEN",
    "message": "string",
    "fields": { "email": "string | undefined" }
  }
}
```

## Operations

### POST /api/auth/signup

Create a customer account. Role is always `CUSTOMER`.

**Body**: `AccountInput`. Password confirmation field is accepted as `confirmPassword`; server MUST
compare.

**Success (201)**

```json
{ "account": "AccountSummary" }
```

**Errors**

- 400 VALIDATION_ERROR: invalid email, short password, mismatched confirmation, missing fields.
- 409 EMAIL_IN_USE: email already registered.
- 500: unexpected server error.

**Acceptance mapping**: FR-012, FR-014, edge case duplicate email, US2 scenarios 1-2.

---

### POST /api/auth/login

Authenticate a customer or administrator.

**Body**

```json
{ "email": "string", "password": "string" }
```

**Success (200)**

```json
{ "account": "AccountSummary" }
```

Sets a signed session cookie. Response MUST NOT include password hash.

**Errors**

- 400 VALIDATION_ERROR: missing email/password.
- 401 INVALID_CREDENTIALS: email unknown or password incorrect (same generic message).
- 500: unexpected server error.

**Acceptance mapping**: FR-013, US2 scenarios 3-4.

---

### POST /api/auth/logout

End the current session. Requires authenticated session.

**Success (200)**: `{ "message": "Logged out" }`

**Errors**

- 401: no active session.

**Acceptance mapping**: FR-013, US2 scenario 5.

---

### GET /api/auth/me

Return current authenticated account.

**Success (200)**: `{ "account": "AccountSummary" }`  
**Success (200 when anonymous)**: `{ "account": null }`

**Acceptance mapping**: logged-in status in navigation (US2 scenario 3), admin gating preparation.

## Authorization Rules

- Public signup MUST NOT allow assigning ADMIN role.
- Admin-only operations require `role === ADMIN`.
- Session state MUST be derived from signed cookie, not client-provided role values.
