import { cn } from '@/utils/format';
import type { ReactNode } from 'react';

export interface TabItem { id: string; label: string; icon?: ReactNode; badge?: string | number }
export default function Tabs({ tabs, active, onChange, className, variant = 'pill' }: { tabs: TabItem[]; active: string; onChange: (id: string) => void; className?: string; variant?: 'pill' | 'underline' }) {
  return (
    <div role="tablist" className={cn('hide-scrollbar flex gap-1 overflow-x-auto', variant === 'pill' ? 'rounded-2xl bg-slate-100 p-1 dark:bg-white/5' : 'border-b border-black/10 dark:border-white/10', className)}>
      {tabs.map((t) => {
        const on = t.id === active;
        return (
          <button key={t.id} role="tab" aria-selected={on} onClick={() => onChange(t.id)}
            className={cn('flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap px-4 py-2 text-sm font-semibold transition',
              variant === 'pill' ? cn('flex-1 rounded-xl', on ? 'bg-white text-primary shadow-soft dark:bg-navy-600 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white')
                : cn('-mb-px border-b-2', on ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'))}>
            {t.icon}{t.label}
            {t.badge !== undefined && <span className="rounded-full bg-primary/10 px-1.5 text-[10px] font-bold text-primary">{t.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}
