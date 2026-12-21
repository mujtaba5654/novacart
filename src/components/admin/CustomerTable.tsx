import Link from "next/link";
import { formatCurrency } from "@/lib/orders";
import type { CustomerSummary } from "@/lib/types";
import { Pagination } from "@/components/admin/Pagination";

interface CustomerTableProps {
  customers: CustomerSummary[];
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
  hrefForPage: (page: number) => string;
}

export function CustomerTable({ customers, page, pageSize, total, pageCount, hrefForPage }: CustomerTableProps) {
  if (customers.length === 0) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Total spent</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{customer.name}</p>
                  <p className="text-xs text-slate-500">{customer.email}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{new Date(customer.createdAt).toLocaleDateString("en-US")}</td>
                <td className="px-4 py-3 text-slate-600">{customer.orderCount}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{formatCurrency(customer.totalSpent, "USD")}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/customers/${customer.id}`} className="font-semibold text-brand hover:underline">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-slate-200 p-4">
        <Pagination page={page} pageSize={pageSize} total={total} pageCount={pageCount} hrefForPage={hrefForPage} />
      </div>
    </section>
  );
}
