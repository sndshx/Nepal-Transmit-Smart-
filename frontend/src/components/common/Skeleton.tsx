import { cn } from '@/utils/format';

export function Skeleton({ className }: { className?: string }) { return <div className={cn('skeleton h-4 w-full', className)} aria-hidden />; }
export function SkeletonCards({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('space-y-3', className)} role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card space-y-3 p-4"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-3 w-3/4" /><Skeleton className="h-3 w-1/3" /></div>
      ))}
    </div>
  );
}
export function SkeletonTable({ rows = 6 }: { rows?: number }) {
  return <div className="space-y-2 p-4" role="status" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-9" />)}</div>;
}
