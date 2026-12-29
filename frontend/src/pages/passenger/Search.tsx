import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility,
  AlertTriangle,
  ArrowDownUp,
  Compass,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useT } from '@/i18n';
import { useBookingStore } from '@/store/bookingStore';
import { useQuery } from '@/services/db';
import { alternatives, recommend, trafficReport } from '@/services/aiService';
import type { PassengerType } from '@/utils/fare';
import { cn } from '@/utils/format';
import { StopPicker } from '@/components/passenger/SearchCard';
import RouteCard from '@/components/passenger/RouteCard';
import JourneyScore from '@/components/passenger/JourneyScore';
import Tabs from '@/components/common/Tabs';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/common/Button';
import { SkeletonCards } from '@/components/common/Skeleton';

const RECENT_KEY = 'nts-recent-searches';

function saveRecentSearch(fromId: string, toId: string) {
  if (!fromId || !toId || fromId === toId) return;
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const list: { fromId: string; toId: string; at: number }[] = raw ? JSON.parse(raw) : [];
    const next = [{ fromId, toId, at: Date.now() }, ...list.filter((x) => !(x.fromId === fromId && x.toId === toId))].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export default function Search() {
  const { t, tr } = useT();
  const draft = useBookingStore();
  const fromId = draft.fromId || 'st-kalanki';
  const toId = draft.toId || 'st-koteshwor';
  const [tab, setTab] = useState<'best' | 'cheapest' | 'fastest'>('best');

  useEffect(() => {
    saveRecentSearch(fromId, toId);
  }, [fromId, toId]);

  const recQ = useQuery(
    () =>
      recommend({
        fromId,
        toId,
        passengerType: draft.passengerType,
        accessible: draft.filters.accessible,
        womenSafe: draft.filters.womenSafe,
        elderly: draft.filters.elderly,
      }),
    [fromId, toId, draft.passengerType, draft.filters.accessible, draft.filters.womenSafe, draft.filters.elderly],
  );

  const altQ = useQuery(() => alternatives(fromId, toId), [fromId, toId]);
  const trafficQ = useQuery(() => trafficReport(), []);

  const sortedOptions = useMemo(() => {
    const opts = recQ.data?.options ?? [];
    return [...opts].sort((a, b) => {
      if (tab === 'cheapest') return a.fare - b.fare || a.minutes - b.minutes;
      if (tab === 'fastest') return a.minutes - b.minutes;
      return b.score.score - a.score.score;
    });
  }, [recQ.data, tab]);

  const toggleFilter = (k: 'accessible' | 'womenSafe' | 'elderly') => {
    draft.set({ filters: { ...draft.filters, [k]: !draft.filters[k] } });
  };

  const pTypes: { id: PassengerType; en: string; ne: string }[] = [
    { id: 'regular', en: 'Regular', ne: 'सामान्य' },
    { id: 'student', en: 'Student -25%', ne: 'विद्यार्थी -२५%' },
    { id: 'senior', en: 'Senior -30%', ne: 'ज्येष्ठ -३०%' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{tr('Search routes', 'रुट खोज्नुहोस्')}</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {tr('Compare live departures, fares & crowd levels', 'प्रत्यक्ष गाडी, भाडा र भीड तुलना गर्नुहोस्')}
        </p>
      </div>

      {/* Editable From/To */}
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

      {/* Filter chips */}
      <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          aria-pressed={draft.filters.accessible}
          onClick={() => toggleFilter('accessible')}
          className={cn(
            'flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold',
            draft.filters.accessible
              ? 'border-primary bg-primary text-white'
              : 'border-black/10 bg-white text-slate-600 dark:border-white/15 dark:bg-navy-700 dark:text-slate-200',
          )}
        >
          <Accessibility className="h-3.5 w-3.5" />
          {tr('Accessible', 'ह्वीलचेयर')}
        </button>
        <button
          type="button"
          aria-pressed={draft.filters.womenSafe}
          onClick={() => toggleFilter('womenSafe')}
          className={cn(
            'flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold',
            draft.filters.womenSafe
              ? 'border-primary bg-primary text-white'
              : 'border-black/10 bg-white text-slate-600 dark:border-white/15 dark:bg-navy-700 dark:text-slate-200',
          )}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {tr('Women-safe', 'महिला-सुरक्षित')}
        </button>
        <button
          type="button"
          aria-pressed={draft.filters.elderly}
          onClick={() => toggleFilter('elderly')}
          className={cn(
            'flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold',
            draft.filters.elderly
              ? 'border-primary bg-primary text-white'
              : 'border-black/10 bg-white text-slate-600 dark:border-white/15 dark:bg-navy-700 dark:text-slate-200',
          )}
        >
          <Users className="h-3.5 w-3.5" />
          {tr('Low crowd', 'कम भीड')}
        </button>
      </div>

      {/* Passenger type */}
      <div className="grid grid-cols-3 gap-1.5">
        {pTypes.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => draft.set({ passengerType: p.id })}
            className={cn(
              'rounded-xl border py-1.5 text-xs font-bold transition',
              draft.passengerType === p.id
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-black/10 bg-white text-slate-600 dark:border-white/15 dark:bg-navy-700 dark:text-slate-300',
            )}
          >
            {tr(p.en, p.ne)}
          </button>
        ))}
      </div>

      {/* Delay banner */}
      {trafficQ.data?.banner && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-300/60 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{trafficQ.data.banner}</span>
        </div>
      )}

      {/* Sort tabs */}
      <Tabs
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'best', label: t('best') },
          { id: 'cheapest', label: t('cheapest') },
          { id: 'fastest', label: t('fastest') },
        ]}
      />

      <QueryView q={recQ} skeleton={<SkeletonCards count={3} />}>
        {(rec) => (
          <div className="space-y-3">
            {/* AI Recommendation Card */}
            {rec.best && (
              <div className="card border-l-4 border-l-accent bg-gradient-to-br from-amber-50/70 to-white p-4 dark:from-amber-950/20 dark:to-navy-700">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-primary">
                  <Sparkles className="h-4 w-4 text-accent" />
                  {tr('AI Recommendation', 'एआई सिफारिस')}
                </div>
                <p className="mb-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {tr(rec.message, rec.messageNe)}
                </p>
                <JourneyScore result={rec.best.score} />
              </div>
            )}

            {sortedOptions.length === 0 ? (
              <EmptyState
                title={tr('No direct vehicles found', 'सिधा गाडी भेटिएन')}
                message={tr(
                  'Try relaxing your filters or check multi-leg transfers in the trip planner.',
                  'फिल्टर हटाएर हेर्नुहोस् वा ट्रिप प्लानरमा ट्रान्सफर विकल्प हेर्नुहोस्।',
                )}
                action={
                  <Link to="/app/trip-planner">
                    <Button size="sm">
                      <Compass className="h-4 w-4" />
                      {tr('Open Trip Planner', 'ट्रिप प्लानर खोल्नुहोस्')}
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {sortedOptions.map((o, idx) => (
                  <RouteCard key={o.trip.id} option={o} highlight={idx === 0 && tab === 'best'} />
                ))}
              </div>
            )}

            {/* Alternative suggestions when empty or few */}
            {sortedOptions.length <= 2 && altQ.data && altQ.data.length > 0 && (
              <div className="card space-y-2 p-4">
                <h2 className="text-xs font-extrabold uppercase tracking-wide text-secondary dark:text-blue-300">
                  {tr('Alternative & Transfer Options', 'वैकल्पिक तथा ट्रान्सफर रुट')}
                </h2>
                {altQ.data.slice(0, 3).map((alt, i) => (
                  <div key={i} className="rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-white/5">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{alt.text}</p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {alt.routes.map((r) => (
                        <Link key={r.id} to={`/app/route/${r.id}`} className="font-bold text-primary underline">
                          {r.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </QueryView>
    </div>
  );
}
