"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import type { NormalizedRole } from "@/lib/types";

const ROLE_OPTIONS: NormalizedRole[] = [
  "SUPER_ADMIN",
  "PRODUCT_MANAGER",
  "ORDER_MANAGER",
  "INVENTORY_MANAGER",
  "CUSTOMER",
];

const selectClass =
  "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

export function StaffRoleForm({ staffId, role }: { staffId: string; role: NormalizedRole }) {
  const router = useRouter();
  const [selected, setSelected] = useState<NormalizedRole>(role);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/staff/${staffId}/role`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: selected }),
      });
      const data = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Unable to update role");
      setMessage("Role updated");
      router.refresh();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Unable to update role");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`staff-role-${staffId}`}>Role</label>
      <select
        id={`staff-role-${staffId}`}
        value={selected}
        onChange={(event) => setSelected(event.target.value as NormalizedRole)}
        className={selectClass}
        disabled={busy}
      >
        {ROLE_OPTIONS.map((option) => (
          <option key={option} value={option}>{option.replace("_", " ")}</option>
        ))}
      </select>
      <Button type="submit" variant="secondary" disabled={busy || selected === role}>
        {busy ? "Saving..." : "Update"}
      </Button>
      {message ? <span className="text-xs text-emerald-600">{message}</span> : null}
      {error ? <span className="text-xs text-red-600" role="alert">{error}</span> : null}
    </form>
  );
}
