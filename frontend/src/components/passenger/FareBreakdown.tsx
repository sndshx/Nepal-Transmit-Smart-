import { Minus, Plus, Tag } from 'lucide-react';
import type { FareBreakdownT, PassengerType } from '@/utils/fare';
import { useT } from '@/i18n';
import { cn, npr } from '@/utils/format';

interface FareBreakdownProps {
  breakdown: FareBreakdownT;
  passengerType?: PassengerType;
  onPassengerTypeChange?: (type: PassengerType) => void;
  seats?: number;
  onSeatsChange?: (seats: number) => void;
  maxSeats?: number;
  className?: string;
}

/** Itemized fare card with optional passenger-type & seat-count controls. */
export default function FareBreakdown({
  breakdown,
  passengerType,
  onPassengerTypeChange,
  seats,
  onSeatsChange,
  maxSeats = 6,
  className,
}: FareBreakdownProps) {
  const { tr, lang } = useT();
  const types: { id: PassengerType; en: string; ne: string; badge?: string }[] = [
    { id: 'regular', en: 'Regular', ne: 'सामान्य' },
    { id: 'student', en: 'Student', ne: 'विद्यार्थी', badge: '-25%' },
    { id: 'senior', en: 'Senior', ne: 'ज्येष्ठ', badge: '-30%' },
  ];

  return (
    <div className={cn('card p-4', className)}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
          {tr('Fare breakdown', 'भाडा विवरण')}
        </h3>
        {onSeatsChange && seats !== undefined && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {tr('Seats', 'सिट')}
            </span>
            <div className="flex items-center rounded-xl border border-black/10 dark:border-white/15">
              <button
                type="button"
                aria-label={tr('Decrease seats', 'सिट घटाउनुहोस्')}
                disabled={seats <= 1}
                onClick={() => onSeatsChange(Math.max(1, seats - 1))}
                className="p-1.5 text-slate-600 disabled:opacity-40 dark:text-slate-300"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[1.5rem] text-center text-xs font-extrabold">{seats}</span>
              <button
                type="button"
                aria-label={tr('Increase seats', 'सिट बढाउनुहोस्')}
                disabled={seats >= maxSeats}
                onClick={() => onSeatsChange(Math.min(maxSeats, seats + 1))}
                className="p-1.5 text-slate-600 disabled:opacity-40 dark:text-slate-300"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {onPassengerTypeChange && passengerType && (
        <div className="mb-3 grid grid-cols-3 gap-1.5" role="radiogroup" aria-label={tr('Passenger type', 'यात्रु प्रकार')}>
          {types.map((t) => {
            const active = passengerType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onPassengerTypeChange(t.id)}
                className={cn(
                  'rounded-xl border px-2 py-1.5 text-xs font-bold transition',
                  active
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-black/10 text-slate-600 hover:bg-slate-50 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/5',
                )}
              >
                <span>{tr(t.en, t.ne)}</span>
                {t.badge && <span className="ml-1 text-[10px] text-success">{t.badge}</span>}
              </button>
            );
          })}
        </div>
      )}

      <dl className="space-y-1.5 text-xs">
        <div className="flex justify-between text-slate-600 dark:text-slate-300">
          <dt>{tr('Base fare', 'आधारभूत भाडा')}</dt>
          <dd className="font-semibold">{npr(breakdown.base, lang)}</dd>
        </div>
        <div className="flex justify-between text-slate-600 dark:text-slate-300">
          <dt>{tr('Distance fare', 'दूरी भाडा')}</dt>
          <dd className="font-semibold">{npr(breakdown.distance, lang)}</dd>
        </div>
        {breakdown.peak > 0 && (
          <div className="flex justify-between text-amber-600 dark:text-amber-400">
            <dt>{tr('Peak hour surcharge', 'पिक आवर शुल्क')}</dt>
            <dd className="font-semibold">+{npr(breakdown.peak, lang)}</dd>
          </div>
        )}
        {breakdown.discount > 0 && (
          <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
            <dt className="flex items-center gap-1">
              <Tag className="h-3 w-3" />
              {tr('Discount', 'छुट')}
            </dt>
            <dd className="font-semibold">-{npr(breakdown.discount, lang)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-black/5 pt-2 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
          <dt>{tr('Per seat', 'प्रति सिट')}</dt>
          <dd className="font-bold text-slate-800 dark:text-slate-200">{npr(breakdown.perSeat, lang)}</dd>
        </div>
        <div className="flex items-center justify-between border-t border-black/10 pt-2 text-sm font-extrabold text-slate-900 dark:border-white/15 dark:text-white">
          <dt>
            {tr('Total', 'जम्मा')} ({breakdown.seats} {tr(breakdown.seats === 1 ? 'seat' : 'seats', 'सिट')})
          </dt>
          <dd className="text-base text-primary">{npr(breakdown.total, lang)}</dd>
        </div>
      </dl>
    </div>
  );
}
