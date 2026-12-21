import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "@/components/forms/SignupForm";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand">Join NovaCart</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Create your account</h1>
        <p className="mt-2 text-sm text-slate-600">
          Save your details and check out faster next time.
        </p>
        <div className="mt-6">
          <SignupForm />
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">
        By continuing you agree to use NovaCart responsibly.{" "}
        <Link href="/products" className="text-brand hover:underline">
          Browse products
        </Link>
      </p>
    </div>
  );
}
