import Link from "next/link";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
  hrefForPage: (page: number) => string;
}

export function Pagination({ page, pageSize, total, pageCount, hrefForPage }: PaginationProps) {
  if (pageCount <= 1) return null;
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const previous = Math.max(1, page - 1);
  const next = Math.min(pageCount, page + 1);

  return (
    <nav className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row" aria-label="Pagination">
      <p className="text-xs text-slate-500">Showing {start}-{end} of {total}</p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={hrefForPage(previous)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Previous</Link>
        ) : (
          <span className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-400">Previous</span>
        )}
        <span className="text-sm text-slate-600">Page {page} of {pageCount}</span>
        {page < pageCount ? (
          <Link href={hrefForPage(next)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Next</Link>
        ) : (
          <span className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-400">Next</span>
        )}
      </div>
    </nav>
  );
}
