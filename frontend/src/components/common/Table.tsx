import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { SkeletonTable } from './Skeleton';
import EmptyState from './EmptyState';
import Pagination from './Pagination';
import { cn } from '@/utils/format';
import { useT } from '@/i18n';

export interface Column<T> { key: string; header: string; render?: (row: T) => ReactNode; sortValue?: (row: T) => string | number; className?: string }
interface Props<T> {
  columns: Column<T>[]; rows: T[] | undefined; rowKey: (r: T) => string; loading?: boolean; pageSize?: number;
  searchText?: (r: T) => string; toolbar?: ReactNode; emptyTitle?: string; emptyMessage?: string; onRowClick?: (r: T) => void;
}

/** Generic table with built-in search, sorting, pagination, skeleton and empty state. */
export default function DataTable<T>({ columns, rows, rowKey, loading, pageSize = 8, searchText, toolbar, emptyTitle, emptyMessage, onRowClick }: Props<T>) {
  const { t } = useT();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(1);

  const view = useMemo(() => {
    let r = rows ?? [];
    if (q && searchText) r = r.filter((x) => searchText(x).toLowerCase().includes(q.toLowerCase()));
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col?.sortValue) r = [...r].sort((a, b) => { const x = col.sortValue!(a), y = col.sortValue!(b); return (x > y ? 1 : x < y ? -1 : 0) * sort.dir; });
    }
    return r;
  }, [rows, q, sort, columns, searchText]);

  const pageCount = Math.max(1, Math.ceil(view.length / pageSize));
  const cur = Math.min(page, pageCount);
  const slice = view.slice((cur - 1) * pageSize, cur * pageSize);

  return (
    <div className="card overflow-hidden">
      {(searchText || toolbar) && (
        <div className="flex flex-wrap items-center gap-3 border-b border-black/5 p-3 dark:border-white/10">
          {searchText && (
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input aria-label={t('search')} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={`${t('search')}…`} className="input-base pl-9" />
            </div>
          )}
          {toolbar}
        </div>
      )}
      {loading ? <SkeletonTable /> : view.length === 0 ? <EmptyState title={emptyTitle ?? t('noData')} message={emptyMessage} /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500 dark:bg-white/5 dark:text-slate-400">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} scope="col" className={cn('whitespace-nowrap px-4 py-3', c.className)} aria-sort={sort?.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
                    {c.sortValue ? (
                      <button className="inline-flex items-center gap-1 uppercase" onClick={() => setSort((s) => (s?.key === c.key ? { key: c.key, dir: (s.dir * -1) as 1 | -1 } : { key: c.key, dir: 1 }))}>
                        {c.header}{sort?.key === c.key && (sort.dir === 1 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
                      </button>
                    ) : c.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {slice.map((r) => (
                <tr key={rowKey(r)} onClick={onRowClick ? () => onRowClick(r) : undefined} className={cn('transition-colors hover:bg-slate-50 dark:hover:bg-white/5', onRowClick && 'cursor-pointer')}>
                  {columns.map((c) => <td key={c.key} className={cn('px-4 py-3 align-middle', c.className)}>{c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? '')}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={cur} pageCount={pageCount} onChange={setPage} />
    </div>
  );
}
