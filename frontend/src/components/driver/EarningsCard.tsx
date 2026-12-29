import { Banknote, Calendar, TrendingUp } from 'lucide-react';
import { useT } from '@/i18n';
import { npr } from '@/utils/format';

interface EarningsCardProps {
  today: number;
  week: number;
  month: number;
  trips: number;
  passengers: number;
}

/** Summary card for driver's today / week / month earnings. */
export default function EarningsCard({ today, week, month, trips, passengers }: EarningsCardProps) {
  const { tr, lang } = useT();

  return (
    <div className="card overflow-hidden bg-gradient-to-br from-secondary to-navy-700 p-5 text-white">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-white/75">
            {tr("Today's earnings", 'आजको आम्दानी')}
          </p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums">{npr(today, lang)}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15">
          <Banknote className="h-5 w-5" />
        </span>
      </div>

      <p className="mt-2 text-xs text-white/80">
        {trips} {tr('completed trips', 'पूरा भएका यात्रा')} · {passengers} {tr('passengers', 'यात्रु')}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-3">
        <div className="rounded-xl bg-white/10 p-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/75">
            <TrendingUp className="h-3.5 w-3.5" />
            {tr('This week', 'यो हप्ता')}
          </div>
          <p className="mt-0.5 text-base font-extrabold tabular-nums">{npr(week, lang)}</p>
        </div>
        <div className="rounded-xl bg-white/10 p-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/75">
            <Calendar className="h-3.5 w-3.5" />
            {tr('This month', 'यो महिना')}
          </div>
          <p className="mt-0.5 text-base font-extrabold tabular-nums">{npr(month, lang)}</p>
        </div>
      </div>
    </div>
  );
}
