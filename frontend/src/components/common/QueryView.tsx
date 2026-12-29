import type { ReactNode } from 'react';
import type { QueryState } from '@/services/db';
import { SkeletonCards } from './Skeleton';
import { ErrorState } from './EmptyState';

/** Renders loading skeleton / error / content for a useQuery result. */
export default function QueryView<T>({ q, children, skeleton }: { q: QueryState<T>; children: (data: T) => ReactNode; skeleton?: ReactNode }) {
  if (q.loading && q.data === undefined) return <>{skeleton ?? <SkeletonCards />}</>;
  if (q.error) return <ErrorState message={q.error} onRetry={q.reload} />;
  if (q.data === undefined) return null;
  return <>{children(q.data)}</>;
}
