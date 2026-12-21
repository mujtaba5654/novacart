"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { ErrorState } from "@/components/ui/EmptyState";
import { clearCart } from "@/lib/cart";
import type { CartItem, OrderConfirmation } from "@/lib/types";

export function CheckoutForm({ items, onSuccess }: { items: CartItem[]; onSuccess: (order: OrderConfirmation) => void }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    postalCode: "",
    notes: "",
    couponCode: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    setErrors({});
    if (items.length === 0) {
      setServerError("Your cart is empty. Add a product before checking out.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
          priceSnapshots: Object.fromEntries(items.map((item) => [item.productId, item.price])),
          couponCode: form.couponCode.trim() || null,
          customer: { name: form.name, email: form.email, phone: form.phone },
          delivery: {
            addressLine1: form.addressLine1,
            addressLine2: form.addressLine2 || null,
            city: form.city,
            postalCode: form.postalCode,
            notes: form.notes || null,
          },
        }),
      });
      const data = (await response.json()) as OrderConfirmation | {
        error?: {
          message?: string;
          fields?: Record<string, string>;
          details?: { fields?: Record<string, string> };
        };
      };
      if (!response.ok) {
        const error = "error" in data ? data.error : undefined;
        setErrors({ ...(error?.fields ?? {}), ...(error?.details?.fields ?? {}) });
        setServerError(error?.message ?? "Unable to place order. Please try again.");
        return;
      }
      clearCart();
      onSuccess(data as OrderConfirmation);
    } catch {
      setServerError("Unable to place order. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">Your details</h2>
      {serverError ? <div className="mt-4"><ErrorState message={serverError} /></div> : null}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}>
          <Input value={form.name} onChange={(event) => update("name", event.target.value)} autoComplete="name" />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} autoComplete="email" />
        </Field>
        <Field label="Phone number" error={errors.phone}>
          <Input type="tel" value={form.phone} onChange={(event) => update("phone", event.target.value)} autoComplete="tel" />
        </Field>
        <Field label="City" error={errors.city}>
          <Input value={form.city} onChange={(event) => update("city", event.target.value)} autoComplete="address-level2" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Address" error={errors.addressLine1}>
            <Input value={form.addressLine1} onChange={(event) => update("addressLine1", event.target.value)} autoComplete="address-line1" />
          </Field>
        </div>
        <Field label="Address line 2 (optional)">
          <Input value={form.addressLine2} onChange={(event) => update("addressLine2", event.target.value)} autoComplete="address-line2" />
        </Field>
        <Field label="Postal code" error={errors.postalCode}>
          <Input value={form.postalCode} onChange={(event) => update("postalCode", event.target.value)} autoComplete="postal-code" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Delivery notes (optional)">
            <Textarea rows={3} value={form.notes} onChange={(event) => update("notes", event.target.value)} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Coupon code (optional)" error={errors.couponCode}>
            <Input
              value={form.couponCode}
              onChange={(event) => update("couponCode", event.target.value.toUpperCase())}
              placeholder="e.g. SAVE10"
              autoComplete="off"
              maxLength={40}
            />
          </Field>
        </div>
      </div>
      <Button type="submit" disabled={submitting || items.length === 0} className="mt-6 w-full">
        {submitting ? "Placing order..." : "Place order"}
      </Button>
    </form>
  );
}
