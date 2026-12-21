# Contract: Sales Analytics

**Feature**: 002-advanced-admin-panel

## GET /api/admin/analytics

**Permission**: `analytics.view`
Query: `from` and `to` inclusive ISO dates (defaults to last 30 days). Invalid range (`to < from`) returns `400 VALIDATION_ERROR`.

Response:

```json
{
  "range": { "from": "2026-11-20", "to": "2026-12-19" },
  "totals": { "revenue": 1234.56, "orders": 30 },
  "trend": [{ "date": "2026-12-19", "revenue": 45.00, "orders": 2 }],
  "topProducts": [
    { "productId": "...", "name": "...", "unitsSold": 12, "revenue": 240.00 }
  ]
}
```

Rules: include orders created in range with `status != CANCELLED`; revenue from `totalCents`; product performance from `OrderItem.lineTotalCents` and quantity; empty range returns zeros/empty arrays and no error. Dashboard sales summary uses the same business rules.
