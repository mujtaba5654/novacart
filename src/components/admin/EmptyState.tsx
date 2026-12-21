import type { ReactNode } from "react";

interface AdminEmptyStateProps {
  title: string;
  message: string;
  action?: ReactNode;
}

export function AdminEmptyState({ title, message, action }: AdminEmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{message}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
