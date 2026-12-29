import { Minus, Plus, AlertTriangle, Users } from 'lucide-react';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';

interface LoadCounterProps {
  load: number;
  capacity: number;
  busy?: boolean;
  onChange: (nextLoad: number) => void;
}

/** Interactive onboard passenger load counter with crowd level bar and capacity warnings. */
export default function LoadCounter({ load, capacity, busy, onChange }: LoadCounterProps) {
  const { tr } = useT();
  const safeCap = Math.max(1, capacity);
  const ratio = load / safeCap;
  const pct = Math.min(100, Math.round(ratio * 100));

  const level = ratio >= 0.85 ? 'high' : ratio >= 0.45 ? 'medium' : 'low';
  const barColor = level === 'high' ? 'bg-danger' : level === 'medium' ? 'bg-warning' : 'bg-success';
  const tone = level === 'high' ? 'danger' : level === 'medium' ? 'warning' : 'success';
  const levelLabel =
    level === 'high'
      ? tr('Crowded', 'भीडभाड')
      : level === 'medium'
        ? tr('Moderate', 'मध्यम')
        : tr('Comfortable', 'आरामदायी');

  const adjust = (delta: number) => {
    const next = Math.max(0, Math.min(safeCap, load + delta));
    if (next !== load) onChange(next);
  };

  return (
    <div className="card space-y-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {tr('Onboard passengers', 'गाडीमा यात्रु')}
            </p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {tr('Capacity', 'क्षमता')}: {capacity}
            </p>
          </div>
        </div>
        <Badge tone={tone} dot>{levelLabel}</Badge>
      </div>

      {/* Big +/- stepper */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
        <Button
          variant="outline"
          size="lg"
          disabled={busy || load <= 0}
          onClick={() => adjust(-1)}
          aria-label={tr('Decrease passengers by 1', '१ यात्रु घटाउनुहोस्')}
          className="h-14 w-14 rounded-2xl p-0"
        >
          <Minus className="h-6 w-6" />
        </Button>

        <div className="text-center">
          <p className="text-4xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {load}
            <span className="text-lg font-bold text-slate-400"> / {capacity}</span>
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {pct}% {tr('occupied', 'भरिएको')}
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          disabled={busy || load >= safeCap}
          onClick={() => adjust(1)}
          aria-label={tr('Increase passengers by 1', '१ यात्रु थप्नुहोस्')}
          className="h-14 w-14 rounded-2xl p-0"
        >
          <Plus className="h-6 w-6" />
        </Button>
      </div>

      {/* Occupancy progress bar */}
      <div className="space-y-1.5">
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className={cn('h-full rounded-full transition-all duration-300', barColor)} style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between text-[11px] font-semibold text-slate-400">
          <span>0</span>
          <span>{Math.round(capacity / 2)}</span>
          <span>{capacity}</span>
        </div>
      </div>

      {/* Quick boarding / alighting buttons */}
      <div className="grid grid-cols-4 gap-2">
        <Button variant="outline" size="sm" disabled={busy || load <= 0} onClick={() => adjust(-5)}>
          -5
        </Button>
        <Button variant="outline" size="sm" disabled={busy || load <= 0} onClick={() => adjust(-1)}>
          -1
        </Button>
        <Button variant="secondary" size="sm" disabled={busy || load >= safeCap} onClick={() => adjust(1)}>
          +1
        </Button>
        <Button variant="secondary" size="sm" disabled={busy || load >= safeCap} onClick={() => adjust(5)}>
          +5
        </Button>
      </div>

      {/* Capacity warnings */}
      {load >= safeCap && (
        <div role="alert" className="flex items-start gap-2 rounded-xl bg-danger/10 p-3 text-xs font-semibold text-red-700 dark:text-red-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{tr('Vehicle is at full capacity. Do not board more passengers.', 'गाडी पूर्ण क्षमतामा छ। थप यात्रु नचढाउनुहोस्।')}</span>
        </div>
      )}
      {load < safeCap && ratio >= 0.85 && (
        <div role="status" className="flex items-start gap-2 rounded-xl bg-warning/15 p-3 text-xs font-semibold text-amber-800 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{tr('Almost full — only a few seats or standing spots left.', 'लगभग भरिएको — थोरै सिट वा उभिने ठाउँ मात्र बाँकी छ।')}</span>
        </div>
      )}
    </div>
  );
}
