"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";

type Mode = "quantity" | "delta";

export function InventoryAdjustmentForm({ productId, currentQuantity }: { productId: string; currentQuantity: number }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("quantity");
  const [quantity, setQuantity] = useState(String(currentQuantity));
  const [delta, setDelta] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const response = await fetch(`/api/admin/inventory/${productId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(mode === "quantity" ? { quantity: Number(quantity) } : { delta: Number(delta) }),
          reason: reason || null,
        }),
      });
      const data = await response.json() as { error?: { message?: string }; newQuantity?: number };
      if (!response.ok) {
        setError(data.error?.message ?? "Unable to adjust stock.");
        return;
      }
      setMessage(`Stock updated to ${data.newQuantity}.`);
      setDelta("");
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
      {message ? <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p> : null}

      <div className="flex gap-2" role="group" aria-label="Adjustment mode">
        <button type="button" onClick={() => setMode("quantity")} className={`rounded-md px-3 py-2 text-sm ${mode === "quantity" ? "bg-brand text-white" : "bg-slate-100 text-slate-700"}`}>Set quantity</button>
        <button type="button" onClick={() => setMode("delta")} className={`rounded-md px-3 py-2 text-sm ${mode === "delta" ? "bg-brand text-white" : "bg-slate-100 text-slate-700"}`}>Adjust by</button>
      </div>

      {mode === "quantity" ? (
        <Field label="New quantity">
          <Input type="number" min={0} step={1} value={quantity} onChange={(event) => setQuantity(event.target.value)} />
        </Field>
      ) : (
        <Field label="Change amount" hint="Use a negative number to reduce stock">
          <Input type="number" step={1} value={delta} onChange={(event) => setDelta(event.target.value)} placeholder="e.g. -5" />
        </Field>
      )}
      <Field label="Reason (optional)">
        <Textarea rows={2} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Stock count, delivery, correction..." maxLength={500} />
      </Field>
      <Button type="submit" disabled={submitting} className="w-full">{submitting ? "Saving..." : "Save adjustment"}</Button>
    </form>
  );
}
