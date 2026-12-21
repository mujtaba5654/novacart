"use client";

import { formatCurrency } from "@/lib/orders";
import type { AnalyticsDto } from "@/lib/types";

export function TopProductsTable({ products }: { products: AnalyticsDto["topProducts"] }) {
  if (products.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">No product sales in this period.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-left text-sm">
        <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
          <tr><th className="py-2 pr-4">Product</th><th className="py-2 pr-4">Units sold</th><th className="py-2">Revenue</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.slice(0, 20).map((product) => (
            <tr key={product.productId}>
              <td className="py-3 pr-4 font-medium text-slate-900">{product.name}</td>
              <td className="py-3 pr-4 text-slate-600">{product.unitsSold}</td>
              <td className="py-3 font-medium text-slate-900">{formatCurrency(product.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
