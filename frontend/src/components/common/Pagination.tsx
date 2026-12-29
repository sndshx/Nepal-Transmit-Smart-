import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (p: number) => void }) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
      <span className="text-slate-500 dark:text-slate-400">Page {page} / {pageCount}</span>
      <div className="flex gap-1">
        <button aria-label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)} className="rounded-lg border border-black/10 p-1.5 hover:bg-slate-100 disabled:opacity-40 dark:border-white/10 dark:hover:bg-white/10"><ChevronLeft className="h-4 w-4" /></button>
        <button aria-label="Next page" disabled={page >= pageCount} onClick={() => onChange(page + 1)} className="rounded-lg border border-black/10 p-1.5 hover:bg-slate-100 disabled:opacity-40 dark:border-white/10 dark:hover:bg-white/10"><ChevronRight className="h-4 w-4" /></button>
      </div>
    </nav>
  );
}
