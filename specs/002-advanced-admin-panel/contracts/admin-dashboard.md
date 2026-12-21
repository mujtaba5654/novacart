# Contract: Admin Dashboard

**Feature**: 002-advanced-admin-panel

## GET /api/admin/dashboard

**Permission**: `dashboard.view`

Response:

```json
{
  "totals": {
    "revenue": 1234.56,
    "orders": 42,
    "customers": 18,
    "products": 8
  },
  "salesSummary": { "period": "LAST_30_DAYS", "revenue": 900.12, "orders": 30 },
  "recentOrders": [
    { "id": "...", "orderRef": "NC-...", "customerName": "...", "total": 25.00, "currency": "USD", "status": "PENDING", "createdAt": "..." }
  ],
  "lowStock": [
    { "id": "...", "name": "...", "stockQuantity": 2, "lowStockThreshold": 5 }
  ]
}
```

Rules: revenue excludes cancelled orders; cumulative totals and a 30-day sales summary are computed from order records; recent orders are limited to 5; low stock is `stockQuantity <= lowStockThreshold` for available products. Empty data returns zero totals and empty arrays.

## Page: /admin

Renders only sections permitted by the user's permissions; unauthorized direct access is denied server-side. Metrics are visible to all admin roles; action links respect the permission matrix.
