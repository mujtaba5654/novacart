"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Input";
import { ORDER_TRANSITIONS } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";

const selectClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

interface ApiResponse {
  error?: { message?: string };
}

export function OrderStatusForm({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const router = useRouter();
  const nextStatuses = ORDER_TRANSITIONS[status] ?? [];
  const [selected, setSelected] = useState<OrderStatus>(nextStatuses[0] ?? status);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(true), []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!canChange) {
      setError("This order is in a final status.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: selected }),
      });
      const data = (await response.json()) as ApiResponse;
      if (!response.ok) {
        setError(data.error?.message ?? "Unable to update the order status.");
        return;
      }
      setMessage("Status updated.");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const canChange = nextStatuses.length > 0;

  return (
    <form onSubmit={handleSubmit} noValidate data-order-status-form="true" data-ready={ready ? "true" : "false"} className="space-y-4">
      {error ? (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </p>
      ) : null}

      <div className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">
        Current status: <span className="font-semibold text-slate-900">{status}</span>
      </div>

      <Field label="New status" error={canChange ? undefined : "No further changes available"}>
        <select
          aria-label="New status"
          className={selectClass}
          value={selected}
          disabled={!canChange}
          onChange={(event) => setSelected(event.target.value as OrderStatus)}
        >
          {nextStatuses.map((option) => (
            <option key={option} value={option}>
              {option.charAt(0) + option.slice(1).toLowerCase()}
            </option>
          ))}
          {!canChange ? <option value={status}>{status}</option> : null}
        </select>
      </Field>

      <Button type="submit" disabled={submitting || !ready || !canChange} className="w-full">
        {submitting ? "Updating…" : "Update status"}
      </Button>
    </form>
  );
}
