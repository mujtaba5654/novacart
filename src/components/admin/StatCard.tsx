import Link from "next/link";

interface StatCardProps {
  label: string;
  value: string | number;
  description?: string;
  href?: string;
  tone?: "default" | "warning" | "success";
}

const toneStyles: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "border-slate-200 bg-white",
  warning: "border-amber-200 bg-amber-50",
  success: "border-emerald-200 bg-emerald-50",
};

export function StatCard({ label, value, description, href, tone = "default" }: StatCardProps) {
  const body = (
    <div className={`h-full rounded-xl border p-5 shadow-sm ${toneStyles[tone]} ${href ? "transition hover:shadow-md" : ""}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      {description ? <p className="mt-1 text-xs text-slate-500">{description}</p> : null}
    </div>
  );

  return href ? <Link href={href} className="block h-full" aria-label={`${label}: ${value}`}>{body}</Link> : body;
}
