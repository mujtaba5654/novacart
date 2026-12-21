"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";

const defaultStart = "2026-01-01";
const defaultEnd = "2027-01-01";

function forDateTime(value: string, endOfDay: boolean) {
  if (!value) return "";
  return `${value}T${endOfDay ? "23:59" : "00:00"}`;
}

export function CouponForm({ coupon }: {
  coupon?: {
    code: string;
    type: "PERCENT" | "FIXED";
    value: number;
    startsAt: string;
    endsAt: string;
    usageLimit: number | null;
    isActive: boolean;
  };
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    code: coupon?.code ?? "",
    type: coupon?.type ?? "PERCENT",
    value: String(coupon?.value ?? 10),
    startsAt: coupon ? coupon.startsAt.slice(0, 10) : defaultStart,
    endsAt: coupon ? coupon.endsAt.slice(0, 10) : defaultEnd,
    usageLimit: coupon?.usageLimit === null || coupon?.usageLimit === undefined ? "" : String(coupon.usageLimit),
    isActive: coupon?.isActive ?? true,
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update(key: keyof typeof form, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const body = {
        code: form.code,
        type: form.type,
        value: Number(form.value),
        startsAt: forDateTime(form.startsAt, false),
        endsAt: forDateTime(form.endsAt, true),
        usageLimit: form.usageLimit === "" ? null : Number(form.usageLimit),
        isActive: form.isActive,
      };
      const response = await fetch(coupon ? location.pathname.replace(/\/edit$/, "") : "/api/admin/coupons", {
        method: coupon ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json() as { error?: { message?: string; details?: { fields?: Record<string, string> } }; id?: string };
      if (!response.ok) {
        const fieldError = Object.values(data.error?.details?.fields ?? {})[0];
        setError(fieldError ?? data.error?.message ?? "Unable to save coupon.");
        return;
      }
      router.push(coupon ? "/admin/coupons" : `/admin/coupons/${data.id}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {error ? <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <Field label="Code">
        <Input value={form.code} onChange={(event) => update("code", event.target.value.toUpperCase())} placeholder="SAVE10" maxLength={40} />
      </Field>
      <Field label="Discount type">
        <select value={form.type} onChange={(event) => update("type", event.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
          <option value="PERCENT">Percentage</option>
          <option value="FIXED">Fixed amount</option>
        </select>
      </Field>
      <Field label={form.type === "PERCENT" ? "Percentage (1-100)" : "Fixed discount amount"}>
        <Input type="number" min={1} step={form.type === "PERCENT" ? 1 : 0.01} value={form.value} onChange={(event) => update("value", event.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Starts"><Input type="date" value={form.startsAt} onChange={(event) => update("startsAt", event.target.value)} /></Field>
        <Field label="Ends"><Input type="date" value={form.endsAt} onChange={(event) => update("endsAt", event.target.value)} /></Field>
      </div>
      <Field label="Usage limit (blank for unlimited)">
        <Input type="number" min={0} step={1} value={form.usageLimit} onChange={(event) => update("usageLimit", event.target.value)} />
      </Field>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={form.isActive} onChange={(event) => update("isActive", event.target.checked)} className="h-4 w-4" />
        Active
      </label>
      <Button type="submit" disabled={submitting} className="w-full">{submitting ? "Saving..." : coupon ? "Save coupon" : "Create coupon"}</Button>
    </form>
  );
}
