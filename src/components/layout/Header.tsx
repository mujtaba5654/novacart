"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CART_CHANGED_EVENT, cartCount, readCart } from "@/lib/cart";
import { isAdminRole } from "@/lib/permissions";
import type { AccountSummary } from "@/lib/types";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [count, setCount] = useState(0);
  const [account, setAccount] = useState<AccountSummary | null>(null);

  const refresh = useCallback(async () => {
    setCount(cartCount(readCart()));
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      const data = (await response.json()) as { account: AccountSummary | null };
      setAccount(data.account);
    } catch {
      setAccount(null);
    }
  }, []);

  useEffect(() => {
    void refresh();
    window.addEventListener(CART_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(CART_CHANGED_EVENT, refresh);
  }, [refresh, pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAccount(null);
    router.refresh();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="text-xl font-black tracking-tight text-brand">
          Nova<span className="text-slate-900">Cart</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex" aria-label="Primary navigation">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={pathname === link.href ? "text-brand" : "hover:text-brand"}>
              {link.label}
            </Link>
          ))}
          {account && isAdminRole(account.role) ? <Link href="/admin" className="hover:text-brand">Admin</Link> : null}
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* The cart is a shopping tool; hide it inside the admin panel. */}
          {pathname?.startsWith("/admin") ? null : (
            <Link href="/cart" className="relative rounded-md px-2 py-2 text-sm font-medium text-slate-700 hover:text-brand" aria-label={`Cart with ${count} items`}>
              Cart
              {count > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              ) : null}
            </Link>
          )}
          {account ? (
            <>
              <span className="hidden max-w-32 truncate text-sm text-slate-600 sm:inline">{account.name}</span>
              <button type="button" onClick={logout} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Log out
              </button>
            </>
          ) : (
            <Link href="/login" className="rounded-md bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
              Sign in
            </Link>
          )}
        </div>
      </div>
      <nav className="flex items-center justify-center gap-6 border-t border-slate-100 py-2 text-sm text-slate-600 md:hidden" aria-label="Mobile navigation">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={pathname === link.href ? "text-brand" : ""}>
            {link.label}
          </Link>
        ))}
        {account && isAdminRole(account.role) ? <Link href="/admin">Admin</Link> : null}
      </nav>
    </header>
  );
}
