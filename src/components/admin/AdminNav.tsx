import Link from "next/link";
import { hasPermission } from "@/lib/permissions";
import type { NormalizedRole, Permission } from "@/lib/types";

interface AdminNavItem {
  href: string;
  label: string;
  permission: Permission;
}

const NAV_ITEMS: AdminNavItem[] = [
  { href: "/admin", label: "Dashboard", permission: "dashboard.view" },
  { href: "/admin/products", label: "Products", permission: "products.manage" },
  { href: "/admin/orders", label: "Orders", permission: "orders.manage" },
  { href: "/admin/inventory", label: "Inventory", permission: "inventory.manage" },
  { href: "/admin/customers", label: "Customers", permission: "customers.view" },
  { href: "/admin/analytics", label: "Analytics", permission: "analytics.view" },
  { href: "/admin/coupons", label: "Coupons", permission: "coupons.manage" },
  { href: "/admin/reviews", label: "Reviews", permission: "reviews.moderate" },
  { href: "/admin/staff", label: "Staff", permission: "staff.manage" },
];

export function AdminNav({ role }: { role: NormalizedRole }) {
  const items = NAV_ITEMS.filter((item) => hasPermission(role, item.permission));

  return (
    <nav className="flex flex-wrap gap-x-1 gap-y-2" aria-label="Admin navigation">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-white hover:text-brand"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
