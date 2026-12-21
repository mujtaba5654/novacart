import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-bold text-brand">NovaCart</p>
          <p className="mt-1 text-xs text-slate-500">A practical, friendly storefront for everyday finds.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600" aria-label="Footer navigation">
          <Link className="hover:text-brand" href="/">Home</Link>
          <Link className="hover:text-brand" href="/products">Shop</Link>
          <Link className="hover:text-brand" href="/cart">Cart</Link>
          <Link className="hover:text-brand" href="/login">Account</Link>
        </nav>
      </div>
    </footer>
  );
}
