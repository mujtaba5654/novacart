"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";

export function AnalyticsFilters({ initialFrom, initialTo }: { initialFrom: string; initialTo: string }) {
  const router = useRouter();
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (to < from) {
      setError("To date must be on or after from date.");
      return;
    }
    setError(null);
    const params = new URLSearchParams({ from, to });
    router.push(`/admin/analytics?${params.toString()}`);
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_1fr_auto]">
      {error ? <p role="alert" className="text-sm text-red-600 sm:col-span-3">{error}</p> : null}
      <Field label="From"><Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></Field>
      <Field label="To"><Input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></Field>
      <div className="flex items-end"><Button type="submit" className="w-full">Apply range</Button></div>
    </form>
  );
}
