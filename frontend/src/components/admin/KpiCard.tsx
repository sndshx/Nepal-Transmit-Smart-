import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/utils/format';

/** Dashboard KPI tile. `trend` is a % change (positive = up). */
export default function KpiCard({ label, value, icon, trend, tone = 'primary', hint }: { label: string; value: string | number; icon?: ReactNode; trend?: number; tone?: 'primary' | 'secondary' | 'accent' | 'success' | 'danger'; hint?: string }) {
  const tones = { primary: 'bg-primary/10 text-primary', secondary: 'bg-secondary/10 text-secondary dark:text-blue-300', accent: 'bg-accent/20 text-amber-700 dark:text-accent', success: 'bg-success/10 text-success', danger: 'bg-danger/10 text-danger' };
  return (
    <div className="card flex items-start gap-4 p-5">
      {icon && <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', tones[tone])}>{icon}</div>}
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
        <p className="mt-0.5 text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
        {trend !== undefined && (
          <p className={cn('mt-0.5 flex items-center gap-1 text-xs font-bold', trend >= 0 ? 'text-success' : 'text-danger')}>{trend >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}{Math.abs(trend)}%{hint && <span className="font-medium text-slate-400"> {hint}</span>}</p>
        )}
        {trend === undefined && hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      </div>
    </div>
  );
}
