import { AdminNav } from "@/components/admin/AdminNav";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link href="/" className="text-lg font-black tracking-tight text-slate-900">
              Nova<span className="text-brand">Cart</span> Admin
            </Link>
            <p className="text-xs text-slate-500">
              {user.name} · <span className="font-semibold">{user.role.replace("_", " ")}</span>
            </p>
          </div>
          <AdminNav role={user.role} />
        </div>
      </div>
      <main>{children}</main>
    </div>
  );
}
