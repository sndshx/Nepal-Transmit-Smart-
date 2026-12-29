import { useEffect, useState } from 'react';
import { Play, Square, Timer } from 'lucide-react';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';

interface ShiftToggleProps {
  active: boolean;
  since?: string;
  loading?: boolean;
  onToggle: () => void;
  className?: string;
}

function formatElapsed(since?: string): string {
  if (!since) return '00:00:00';
  const sec = Math.max(0, Math.floor((Date.now() - new Date(since).getTime()) / 1000));
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

/** Big driver shift toggle card with live elapsed timer. */
export default function ShiftToggle({ active, since, loading, onToggle, className }: ShiftToggleProps) {
  const { tr } = useT();
  const [elapsed, setElapsed] = useState(() => formatElapsed(since));

  useEffect(() => {
    if (!active || !since) { setElapsed('00:00:00'); return; }
    setElapsed(formatElapsed(since));
    const id = window.setInterval(() => setElapsed(formatElapsed(since)), 1000);
    return () => clearInterval(id);
  }, [active, since]);

  return (
    <div
      className={cn(
        'card overflow-hidden border-2 p-4 transition',
        active
          ? 'border-success/40 bg-gradient-to-br from-success/10 via-white to-white dark:from-success/15 dark:via-navy-800 dark:to-navy-800'
          : 'border-primary/20 bg-gradient-to-br from-primary/5 via-white to-white dark:from-primary/10 dark:via-navy-800 dark:to-navy-800',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Badge tone={active ? 'success' : 'neutral'} dot>
              {active ? tr('Shift active', 'सिफ्ट सक्रिय') : tr('Off duty', 'ड्युटी बाहिर')}
            </Badge>
            {active && since && (
              <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
                <Timer className="h-3.5 w-3.5 text-success" />
                {elapsed}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-base font-extrabold text-slate-900 dark:text-white">
            {active ? tr('You are on duty', 'तपाईं ड्युटीमा हुनुहुन्छ') : tr('Ready to start your shift?', 'सिफ्ट सुरु गर्न तयार हुनुहुन्छ?')}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {active
              ? tr('Trips and live location are active for your vehicle.', 'तपाईंको गाडीको यात्रा र लाइभ स्थान सक्रिय छ।')
              : tr('Start your shift to view today’s trips and broadcast GPS.', 'आजका यात्राहरू हेर्न र GPS पठाउन सिफ्ट सुरु गर्नुहोस्।')}
          </p>
        </div>
      </div>

      <Button
        variant={active ? 'danger' : 'success'}
        size="lg"
        full
        loading={loading}
        onClick={onToggle}
        className="mt-4"
      >
        {active ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
        {active ? tr('End shift', 'सिफ्ट अन्त्य गर्नुहोस्') : tr('Start shift', 'सिफ्ट सुरु गर्नुहोस्')}
      </Button>
    </div>
  );
}
