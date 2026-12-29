import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownUp, Check, Trophy } from 'lucide-react';
import { useT } from '@/i18n';
import { useBookingStore } from '@/store/bookingStore';
import { useQuery } from '@/services/db';
import { searchTrips, type TripOption } from '@/services/tripService';
import { fmtDuration } from '@/utils/eta';
import { cn, npr } from '@/utils/format';
import { StopPicker } from '@/components/passenger/SearchCard';
import CrowdBadge from '@/components/passenger/CrowdBadge';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import { SkeletonCards } from '@/components/common/Skeleton';

export default function Compare() {
  const { t, tr, lang } = useT();
  const draft = useBookingStore();
  const fromId = draft.fromId || 'st-kalanki';
  const toId = draft.toId || 'st-koteshwor';
  const [picked, setPicked] = useState<string[]>([]);

  const q = useQuery(() => searchTrips({ fromId, toId, passengerType: draft.passengerType }), [fromId, toId, draft.passengerType]);

  useEffect(() => {
    if (q.data?.length) {
      setPicked(q.data.slice(0, 3).map((o) => o.trip.id));
    } else {
      setPicked([]);
    }
  }, [q.data]);

  const togglePick = (id: string) => {
    setPicked((cur) => {
      if (cur.includes(id)) return cur.length > 2 ? cur.filter((x) => x !== id) : cur;
      if (cur.length >= 3) return [...cur.slice(1), id];
      return [...cur, id];
    });
  };

  const selected: TripOption[] = (q.data ?? []).filter((o) => picked.includes(o.trip.id));
  const winnerId = selected.length
    ? [...selected].sort((a, b) => b.score.score - a.score.score)[0].trip.id
    : null;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {tr('Compare options', 'विकल्प तुलना')}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {tr('Side-by-side comparison of up to 3 departures', '३ वटा सम्म गाडीको प्रत्यक्ष तुलना')}
        </p>
      </div>

      <div className="card space-y-2.5 p-3.5">
        <StopPicker label={t('from')} value={fromId} onChange={(id) => draft.set({ fromId: id })} />
        <div className="flex justify-center">
          <button
            type="button"
            aria-label={tr('Swap stops', 'स्टप साट्नुहोस्')}
            onClick={() => draft.set({ fromId: toId, toId: fromId })}
            className="-my-1 rounded-full border border-black/10 bg-white p-1.5 text-secondary shadow-soft dark:border-white/10 dark:bg-navy-700 dark:text-blue-300"
          >
            <ArrowDownUp className="h-4 w-4" />
          </button>
        </div>
        <StopPicker label={t('to')} value={toId} onChange={(id) => draft.set({ toId: id })} />
      </div>

      <QueryView q={q} skeleton={<SkeletonCards count={2} />}>
        {(options) =>
          options.length === 0 ? (
            <EmptyState
              title={tr('Nothing to compare', 'तुलना गर्न गाडी छैन')}
              message={tr('Try choosing another From/To pair.', 'कृपया अर्को सुरु र गन्तव्य छान्नुहोस्।')}
            />
          ) : (
            <div className="space-y-4">
              {/* Option selector chips */}
              <div>
                <p className="mb-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                  {tr('Pick 2–3 departures:', '२–३ वटा गाडी छान्नुहोस्:')}
                </p>
                <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {options.map((o) => {
                    const on = picked.includes(o.trip.id);
                    return (
                      <button
                        key={o.trip.id}
                        type="button"
                        onClick={() => togglePick(o.trip.id)}
                        className={cn(
                          'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition',
                          on
                            ? 'border-primary bg-primary text-white'
                            : 'border-black/10 bg-white text-slate-700 dark:border-white/15 dark:bg-navy-700 dark:text-slate-200',
                        )}
                      >
                        {on && <Check className="h-3 w-3" />}
                        {o.route.name} ({npr(o.fare, lang)})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Comparison table */}
              <div className="card overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-black/10 dark:border-white/10">
                      <th className="p-3 font-bold text-slate-500">{tr('Metric', 'मापदण्ड')}</th>
                      {selected.map((o) => {
                        const win = o.trip.id === winnerId;
                        return (
                          <th
                            key={o.trip.id}
                            className={cn(
                              'p-3 font-extrabold',
                              win && 'bg-emerald-50/70 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
                            )}
                          >
                            <div className="flex items-center gap-1">
                              {win && <Trophy className="h-3.5 w-3.5 text-accent" />}
                              <span className="line-clamp-1">{lang === 'ne' ? o.route.nameNe : o.route.name}</span>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/10">
                    <tr>
                      <td className="p-3 font-semibold text-slate-500">{tr('Fare', 'भाडा')}</td>
                      {selected.map((o) => (
                        <td key={o.trip.id} className={cn('p-3 font-extrabold text-primary', o.trip.id === winnerId && 'bg-emerald-50/40 dark:bg-emerald-950/20')}>
                          {npr(o.fare, lang)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-500">{tr('Duration', 'समय')}</td>
                      {selected.map((o) => (
                        <td key={o.trip.id} className={cn('p-3 font-bold', o.trip.id === winnerId && 'bg-emerald-50/40 dark:bg-emerald-950/20')}>
                          {fmtDuration(o.minutes)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-500">{tr('Crowd', 'भीड')}</td>
                      {selected.map((o) => (
                        <td key={o.trip.id} className={cn('p-3', o.trip.id === winnerId && 'bg-emerald-50/40 dark:bg-emerald-950/20')}>
                          <CrowdBadge level={o.crowd} />
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-500">{tr('Delay', 'ढिलाइ')}</td>
                      {selected.map((o) => (
                        <td key={o.trip.id} className={cn('p-3 font-semibold', o.trip.id === winnerId && 'bg-emerald-50/40 dark:bg-emerald-950/20')}>
                          {o.delayMin > 0 ? `+${o.delayMin} min` : tr('On time', 'समयमा')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-500">{tr('Journey Score', 'यात्रा स्कोर')}</td>
                      {selected.map((o) => (
                        <td key={o.trip.id} className={cn('p-3', o.trip.id === winnerId && 'bg-emerald-50/40 dark:bg-emerald-950/20')}>
                          <Badge tone={o.trip.id === winnerId ? 'success' : 'neutral'}>
                            {o.score.score}/100
                          </Badge>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3" />
                      {selected.map((o) => (
                        <td key={o.trip.id} className={cn('p-3', o.trip.id === winnerId && 'bg-emerald-50/40 dark:bg-emerald-950/20')}>
                          <Link to={`/app/book/${o.trip.id}`}>
                            <Button size="sm" full>
                              {t('book')}
                            </Button>
                          </Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )
        }
      </QueryView>
    </div>
  );
}
