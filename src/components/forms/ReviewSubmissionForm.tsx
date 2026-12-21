"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";
import type { ReviewDto } from "@/lib/types";

export function ReviewSubmissionForm({ slug }: { slug: string }) {
  const [form, setForm] = useState({ reviewerName: "", rating: "5", comment: "" });
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const response = await fetch(`/api/products/${slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, rating: Number(form.rating) }),
      });
      const data = await response.json() as { error?: { message?: string; details?: { fields?: Record<string, string> } } };
      if (!response.ok) {
        setError(Object.values(data.error?.details?.fields ?? {})[0] ?? data.error?.message ?? "Unable to submit review.");
        return;
      }
      setMessage("Thank you. Your review is pending moderation.");
      setForm({ reviewerName: "", rating: "5", comment: "" });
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
      <Field label="Your name"><Input value={form.reviewerName} onChange={(event) => setForm({ ...form, reviewerName: event.target.value })} placeholder="Optional if signed in" /></Field>
      <Field label="Rating">
        <select value={form.rating} onChange={(event) => setForm({ ...form, rating: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
          {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} star{value === 1 ? "" : "s"}</option>)}
        </select>
      </Field>
      <Field label="Comment"><Textarea rows={4} value={form.comment} onChange={(event) => setForm({ ...form, comment: event.target.value })} placeholder="Share your experience (10-1000 characters)" /></Field>
      <Button type="submit" disabled={submitting} className="w-full">{submitting ? "Submitting..." : "Submit review"}</Button>
    </form>
  );
}
