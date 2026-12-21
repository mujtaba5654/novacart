"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Server details stay in server logs; only the digest is useful to correlate.
    console.error("Admin page error", error.digest ?? "");
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h1 className="text-lg font-semibold text-red-800">Something went wrong loading this admin page.</h1>
        <p className="mt-2 text-sm text-red-700">
          Your data has not been changed. Try again, or return to the dashboard.
          {error.digest ? <span className="mt-1 block text-xs text-red-600">Reference: {error.digest}</span> : null}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
          >
            Try again
          </button>
          <Link
            href="/admin"
            className="rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-100"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
