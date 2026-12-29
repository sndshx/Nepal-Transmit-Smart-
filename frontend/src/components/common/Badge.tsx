import type { ReactNode } from 'react';
import { cn } from '@/utils/format';

export type Tone = 'neutral' | 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger';
const tones: Record<Tone, string> = {
  neutral: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200',
  primary: 'bg-primary/10 text-primary dark:text-red-300',
  secondary: 'bg-secondary/10 text-secondary dark:bg-blue-400/15 dark:text-blue-300',
  accent: 'bg-accent/20 text-amber-800 dark:text-accent',
  success: 'bg-success/10 text-green-700 dark:text-green-400',
  warning: 'bg-warning/15 text-amber-700 dark:text-amber-400',
  danger: 'bg-danger/10 text-red-700 dark:text-red-400',
};
export default function Badge({ tone = 'neutral', children, className, dot }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold', tones[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}{children}
    </span>
  );
}

/** Maps common status strings to a tone. */
export const statusTone = (s: string): Tone => ({
  active: 'success', confirmed: 'success', completed: 'success', resolved: 'success', done: 'success', success: 'success', live: 'success', approved: 'success',
  pending: 'warning', scheduled: 'secondary', in_progress: 'warning', assigned: 'warning', idle: 'warning', ongoing: 'primary', medium: 'warning',
  blocked: 'danger', rejected: 'danger', failed: 'danger', cancelled: 'danger', open: 'danger', flagged: 'danger', maintenance: 'danger', high: 'danger',
  low: 'success',
} as Record<string, Tone>)[s] ?? 'neutral';
