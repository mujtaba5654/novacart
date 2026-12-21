"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import type { AccountSummary } from "@/lib/types";

type FormFields = { name: string; email: string; password: string; confirmPassword: string };
type FormErrors = Partial<Record<keyof FormFields | "form", string>>;

interface AuthResponse {
  account?: AccountSummary;
  error?: { code?: string; message?: string; fields?: Record<string, string> };
}

const initialValues: FormFields = { name: "", email: "", password: "", confirmPassword: "" };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupForm() {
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
    const name = values.name.trim();
    if (name.length < 2 || name.length > 80) next.name = "Enter a name between 2 and 80 characters";
    if (!emailPattern.test(values.email.trim().toLowerCase())) next.email = "Enter a valid email address";
    if (values.password.length < 8) next.password = "Use at least 8 characters";
    if (values.confirmPassword !== values.password) next.confirmPassword = "Passwords do not match";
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
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await response.json()) as AuthResponse;

      if (!response.ok || !data.account) {
        setErrors({
          ...(data.error?.fields ?? {}),
          form: data.error?.message ?? "We could not create your account. Please try again.",
        });
        return;
      }

      router.refresh();
      router.push("/");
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

      <Field label="Full name" error={errors.name}>
        <Input
          id="signup-name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(event) => update("name", event.target.value)}
          placeholder="Ada Lovelace"
          required
        />
      </Field>

      <Field label="Email address" error={errors.email}>
        <Input
          id="signup-email"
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
          id="signup-password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={(event) => update("password", event.target.value)}
          placeholder="At least 8 characters"
          required
        />
      </Field>

      <Field label="Confirm password" error={errors.confirmPassword}>
        <Input
          id="signup-confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={(event) => update("confirmPassword", event.target.value)}
          placeholder="Repeat your password"
          required
        />
      </Field>

      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
