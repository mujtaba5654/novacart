"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { isAdminRole } from "@/lib/permissions";
import type { AccountSummary } from "@/lib/types";

type FormFields = { email: string; password: string };
type FormErrors = Partial<Record<keyof FormFields | "form", string>>;

interface AuthResponse {
  account?: AccountSummary;
  error?: { code?: string; message?: string; fields?: Record<string, string> };
}

const initialValues: FormFields = { email: "", password: "" };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const router = useRouter();
  const [values, setValues] = useState<FormFields>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof FormFields, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!emailPattern.test(values.email.trim().toLowerCase())) next.email = "Enter a valid email address";
    if (values.password.length === 0) next.password = "Enter your password";
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await response.json()) as AuthResponse;

      if (!response.ok || !data.account) {
        setErrors({
          ...(data.error?.fields ?? {}),
          form: data.error?.message ?? "Unable to sign in. Please try again.",
        });
        return;
      }

      router.refresh();
      router.push(isAdminRole(data.account.role) ? "/admin" : "/");
    } catch {
      setErrors({ form: "Network error. Check your connection and try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {errors.form ? (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {errors.form}
        </p>
      ) : null}

      <Field label="Email address" error={errors.email}>
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(event) => update("email", event.target.value)}
          placeholder="you@example.com"
          required
        />
      </Field>

      <Field label="Password" error={errors.password}>
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={(event) => update("password", event.target.value)}
          placeholder="Your password"
          required
        />
      </Field>

      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-center text-sm text-slate-600">
        New to NovaCart?{" "}
        <Link href="/signup" className="font-semibold text-brand hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
