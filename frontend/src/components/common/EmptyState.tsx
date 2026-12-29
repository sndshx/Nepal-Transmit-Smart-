import type { ReactNode } from 'react';
import { Inbox, AlertTriangle } from 'lucide-react';
import Button from './Button';

export default function EmptyState({ title, message, icon, action }: { title: string; message?: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <div className="mb-1 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">{icon ?? <Inbox className="h-7 w-7" />}</div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      {message && <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">{message}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <EmptyState icon={<AlertTriangle className="h-7 w-7" />} title="Something went wrong" message={message} action={onRetry && <Button size="sm" onClick={onRetry}>Retry</Button>} />;
}
