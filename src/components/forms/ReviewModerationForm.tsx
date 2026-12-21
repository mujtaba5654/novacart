"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { ReviewDto } from "@/lib/types";

export function ReviewModerationForm({ review }: { review: ReviewDto }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function moderate(status: "APPROVED" | "REJECTED") {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/reviews/${review.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const data = await response.json() as { error?: { message?: string } };
        setError(data.error?.message ?? "Unable to moderate review.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {error ? <p role="alert" className="w-full text-xs text-red-600">{error}</p> : null}
      <Button type="button" disabled={submitting || review.status === "APPROVED"} onClick={() => moderate("APPROVED")}>Approve</Button>
      <Button type="button" variant="secondary" disabled={submitting || review.status === "REJECTED"} onClick={() => moderate("REJECTED")}>Reject</Button>
    </div>
  );
}
