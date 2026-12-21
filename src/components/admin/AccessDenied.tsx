import Link from "next/link";

interface AccessDeniedProps {
  title?: string;
  message?: string;
}

export function AccessDenied({
  title = "Access denied",
  message = "Your account does not have permission to view this admin area.",
}: AccessDeniedProps) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl font-bold text-red-600" aria-hidden="true">!</div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{message}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/admin" className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">Back to dashboard</Link>
          <Link href="/" className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Return to store</Link>
        </div>
      </div>
    </div>
  );
}
