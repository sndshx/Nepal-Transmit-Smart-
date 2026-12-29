import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Armchair, CheckCircle2, MapPin, Navigation, RotateCcw, UsersRound } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import LiveMap from '@/components/map/LiveMap';
import NoVehicleState from '@/components/driver/NoVehicleState';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useLiveVehicles } from '@/store/fleetStore';
import { cols, kvs } from '@/services/collections';
import { toast } from '@/store/notificationStore';
import { cn } from '@/utils/format';

export default function Route() {
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const vehicles = useLiveVehicles((v) => v.driverId === user.id);
  const vehicle = vehicles[0];

  const savedPrefs = kvs.prefs.get()[user.id] ?? {};
  const [stopIdx, setStopIdx] = useState<number>(typeof savedPrefs.routeStopIdx === 'number' ? savedPrefs.routeStopIdx : 0);
  const [justArrived, setJustArrived] = useState(false);

  if (!vehicle) {
    return (
      <div className="space-y-4">
        <PageHeader title={tr('Route & stops', 'रुट र स्टप')} subtitle={tr('तपाईंको रुट र स्टप प्रगति', 'तपाईंको रुट र स्टप प्रगति')} />
        <Card padded={false}><NoVehicleState /></Card>
      </div>
    );
  }

  const route = cols.routes.get(vehicle.routeId);
  const stops = (route?.stopIds ?? []).map((id) => cols.stops.get(id)).filter((s): s is NonNullable<typeof s> => !!s);
  const clampedIdx = Math.min(stopIdx, Math.max(0, stops.length - 1));
  const nextStop = stops[clampedIdx];
  const finished = stops.length > 0 && stopIdx >= stops.length;

  const saveStopIdx = (next: number) => {
    setStopIdx(next);
    const all = kvs.prefs.get();
    kvs.prefs.set({ ...all, [user.id]: { ...(all[user.id] ?? {}), routeStopIdx: next } });
  };

  const handleArrived = (idx: number) => {
    const next = idx + 1;
    saveStopIdx(next);
    setJustArrived(true);
    toast.success(
      tr('Stop updated', 'स्टप अद्यावधिक भयो'),
      tr('Remember to update onboard seats or passenger load.', 'सिट वा यात्रु संख्या अद्यावधिक गर्न नबिर्सनुहोस्।'),
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Route & stops', 'रुट र स्टप')}
        subtitle={lang === 'ne' ? (route?.nameNe ?? route?.name) : (route?.name ?? vehicle.routeId)}
      />

      <LiveMap
        height={240}
        vehicles={[vehicle]}
        stops={stops}
        routeIds={route ? [route.id] : []}
        highlightStopIds={nextStop && !finished ? [nextStop.id] : []}
        followVehicleId={vehicle.id}
      />

      {/* Next stop indicator */}
      <Card className="border-primary/25 bg-primary/5 dark:bg-primary/10">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
              {finished ? tr('Route completed', 'रुट पूरा भयो') : tr('Next stop', 'अर्को स्टप')}
            </p>
            <p className="mt-0.5 truncate text-base font-extrabold text-slate-900 dark:text-white">
              {finished
                ? tr('All stops reached', 'सबै स्टप पुगियो')
                : nextStop
                  ? (lang === 'ne' ? nextStop.nameNe : nextStop.name)
                  : tr('No stops', 'कुनै स्टप छैन')}
            </p>
            {nextStop && !finished && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tr('Stop', 'स्टप')} {clampedIdx + 1} / {stops.length} · {nextStop.city}
              </p>
            )}
          </div>
          {finished ? (
            <Button size="sm" variant="outline" onClick={() => { saveStopIdx(0); setJustArrived(false); }}>
              <RotateCcw className="h-3.5 w-3.5" />
              {tr('Restart', 'फेरि सुरु')}
            </Button>
          ) : (
            <Badge tone="primary" dot>
              <Navigation className="h-3 w-3" />
              {route?.distanceKm ?? 0} km
            </Badge>
          )}
        </div>
      </Card>

      {/* Prompt to update seats & passengers after arriving */}
      {justArrived && (
        <Card className="border-secondary/30 bg-secondary/5 dark:bg-secondary/10">
          <p className="text-xs font-extrabold text-slate-900 dark:text-white">
            {tr('Update passenger count & seats at this stop?', 'यो स्टपमा यात्रु संख्या र सिट अद्यावधिक गर्ने?')}
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <Link
              to="/driver/seats"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-secondary px-3 py-2 text-xs font-bold text-white shadow-soft"
            >
              <Armchair className="h-3.5 w-3.5" />
              {tr('Update seats', 'सिट अपडेट')}
            </Link>
            <Link
              to="/driver/passengers"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-white shadow-soft"
            >
              <UsersRound className="h-3.5 w-3.5" />
              {tr('Update load', 'यात्रु अपडेट')}
            </Link>
          </div>
        </Card>
      )}

      {/* Stop list */}
      <Card title={tr('Stops checklist', 'स्टप सूची')}>
        <div className="space-y-2.5">
          {stops.map((s, idx) => {
            const done = idx < stopIdx;
            const current = idx === stopIdx && !finished;
            return (
              <div
                key={s.id}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-xl border p-3 transition',
                  current
                    ? 'border-primary/40 bg-primary/5 dark:bg-primary/10'
                    : done
                      ? 'border-success/30 bg-success/5 dark:bg-success/10'
                      : 'border-black/5 bg-slate-50 dark:border-white/10 dark:bg-white/5',
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold',
                      done
                        ? 'bg-success text-white'
                        : current
                          ? 'bg-primary text-white'
                          : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300',
                    )}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {lang === 'ne' ? s.nameNe : s.name}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3 w-3" />
                      {s.city}
                    </p>
                  </div>
                </div>

                {current && (
                  <Button size="sm" variant="primary" onClick={() => handleArrived(idx)}>
                    {tr('Arrived at stop', 'स्टप पुगियो')}
                  </Button>
                )}
                {done && <Badge tone="success">{tr('Passed', 'पार भयो')}</Badge>}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
