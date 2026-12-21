"use client";

import { formatCurrency } from "@/lib/orders";
import type { AnalyticsDto } from "@/lib/types";

export function SalesTrendChart({ trend }: { trend: AnalyticsDto["trend"] }) {
  if (trend.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">No sales in this period.</p>;
  }
  const max = Math.max(...trend.map((point) => point.revenue), 1);

  return (
    <div className="space-y-3">
      {trend.slice(-14).map((point) => (
        <div key={point.date} className="grid grid-cols-[90px_1fr_auto] items-center gap-3 text-sm">
          <span className="text-slate-500">{point.date}</span>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(2, (point.revenue / max) * 100)}%` }} />
          </div>
          <span className="font-medium text-slate-800">{formatCurrency(point.revenue)} <span className="text-xs text-slate-500">({point.orders})</span></span>
        </div>
      ))}
    </div>
  );
}
