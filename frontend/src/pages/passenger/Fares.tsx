import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SunMedium } from 'lucide-react';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { listRoutes } from '@/services/routeService';
import { useBookingStore } from '@/store/bookingStore';
import { calcFare, isPeak, type PassengerType } from '@/utils/fare';
import { cn } from '@/utils/format';
import { StopPicker } from '@/components/passenger/SearchCard';
import FareBreakdown from '@/components/passenger/FareBreakdown';
import Select from '@/components/common/Select';
import Button from '@/components/common/Button';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';

export default function Fares() {
  const { t, tr, lang } = useT();
  const nav = useNavigate();
  const draft = useBookingStore();

  const [mode, setMode] = useState<'stops' | 'route'>('stops');
  const [fromId, setFromId] = useState(draft.fromId || 'st-kalanki');
  const [toId, setToId] = useState(draft.toId || 'st-koteshwor');
  const [routeId, setRouteId] = useState('');
  const [passengerType, setPassengerType] = useState<PassengerType>(draft.passengerType);
  const [seats, setSeats] = useState(1);
  const [peakMode, setPeakMode] = useState(() => isPeak());

  const routesQ = useQuery(() => listRoutes({ activeOnly: true }), []);

  const matched = useMemo(() => {
    const routes = routesQ.data ?? [];
    if (!routes.length) return null;
    if (mode === 'route') {
      const r = routes.find((x) => x.id === routeId) ?? routes[0];
      return { route: r, distanceKm: r.distanceKm };
    }
    const direct = routes.find((r) => r.stopIds.includes(fromId) && r.stopIds.includes(toId));
    if (direct) {
      const i = direct.stopIds.indexOf(fromId);
      const j = direct.stopIds.indexOf(toId);
      const frac = Math.abs(j - i) / Math.max(1, direct.stopIds.length - 1);
      return { route: direct, distanceKm: Math.max(1, direct.distanceKm * frac) };
    }
    return { route: routes[0], distanceKm: 6.5 };
  }, [routesQ.data, mode, routeId, fromId, toId]);

  const fakeDate = useMemo(() => {
    const d = new Date();
    d.setHours(peakMode ? 9 : 13, 0, 0, 0);
    return d;
  }, [peakMode]);

  const findVehicles = () => {
    if (mode === 'stops' && fromId && toId && fromId !== toId) {
      draft.set({ fromId, toId, passengerType });
    } else if (matched) {
      const stops = matched.route.stopIds;
      draft.set({ fromId: stops[0], toId: stops[stops.length - 1], passengerType });
    }
    nav('/app/search');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {tr('Fare Estimator', 'भाडा अनुमानक')}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {tr('Live calculation using official valley fare policy', 'आधिकारिक भाडा नीति अनुसारको गणना')}
        </p>
      </div>

      {/* Mode toggle */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-white/5">
        <button
          type="button"
          onClick={() => setMode('stops')}
          className={cn(
            'rounded-xl py-2 text-xs font-bold transition',
            mode === 'stops' ? 'bg-white text-primary shadow-soft dark:bg-navy-600 dark:text-white' : 'text-slate-500',
          )}
        >
          {tr('By Stops', 'स्टप अनुसार')}
        </button>
        <button
          type="button"
          onClick={() => setMode('route')}
          className={cn(
            'rounded-xl py-2 text-xs font-bold transition',
            mode === 'route' ? 'bg-white text-primary shadow-soft dark:bg-navy-600 dark:text-white' : 'text-slate-500',
          )}
        >
          {tr('By Route', 'रुट अनुसार')}
        </button>
      </div>

      <QueryView q={routesQ} skeleton={<SkeletonCards count={2} />}>
        {(routes) => {
          const breakdown = matched
            ? calcFare(matched.route, {
                seats,
                type: passengerType,
                at: fakeDate,
                distanceKm: matched.distanceKm,
              })
            : null;

          return (
            <div className="space-y-4">
              <div className="card space-y-3 p-4">
                {mode === 'stops' ? (
                  <>
                    <StopPicker label={t('from')} value={fromId} onChange={setFromId} />
                    <StopPicker label={t('to')} value={toId} onChange={setToId} />
                  </>
                ) : (
                  <Select
                    label={tr('Select Route', 'रुट छान्नुहोस्')}
                    value={routeId || routes[0]?.id || ''}
                    onChange={(e) => setRouteId(e.target.value)}
                    options={routes.map((r) => ({ value: r.id, label: lang === 'ne' ? r.nameNe : r.name }))}
                  />
                )}

                <button
                  type="button"
                  role="switch"
                  aria-checked={peakMode}
                  onClick={() => setPeakMode((v) => !v)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-bold transition',
                    peakMode
                      ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200'
                      : 'border-black/10 text-slate-600 dark:border-white/15 dark:text-slate-300',
                  )}
                >
                  <span className="flex items-center gap-1.5">
                    <SunMedium className="h-4 w-4" />
                    {tr('Peak hours (8–10 AM, 4–7 PM)', 'पिक आवर (बिहान ८–१०, बेलुका ४–७)')}
                  </span>
                  <span>{peakMode ? tr('ON', 'सक्रिय') : tr('OFF', 'निष्क्रिय')}</span>
                </button>
              </div>

              {breakdown && (
                <FareBreakdown
                  breakdown={breakdown}
                  passengerType={passengerType}
                  onPassengerTypeChange={setPassengerType}
                  seats={seats}
                  onSeatsChange={setSeats}
                />
              )}

              <Button full size="lg" onClick={findVehicles}>
                <Search className="h-4 w-4" />
                {tr('Find vehicles', 'गाडी खोज्नुहोस्')}
              </Button>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
