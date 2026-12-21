import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand">Welcome back</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Sign in to NovaCart</h1>
        <p className="mt-2 text-sm text-slate-600">
          Use your account to continue shopping and managing orders.
        </p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">
        Just browsing?{" "}
        <Link href="/products" className="text-brand hover:underline">
          Continue as a guest
        </Link>
      </p>
    </div>
  );
}
