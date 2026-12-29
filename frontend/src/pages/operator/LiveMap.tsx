import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Gauge, History, MapPin, Navigation, Search, Users } from 'lucide-react';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useLiveVehicles } from '@/store/fleetStore';
import { useQuery } from '@/services/db';
import { listRoutes, listStops } from '@/services/routeService';
import { listDrivers } from '@/services/vehicleService';
import { cn } from '@/utils/format';
import LiveMap from '@/components/map/LiveMap';
import PageHeader from '@/components/common/PageHeader';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';

export default function OperatorLiveMap() {
  const { tr, lang } = useT();
  const user = useCurrentUser();
  const navigate = useNavigate();

  const vehicles = useLiveVehicles((v) => v.operatorId === user.id);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'offline' | 'maintenance'>('all');
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showStops, setShowStops] = useState(true);

  const meta = useQuery(async () => {
    const [routes, stops, drivers] = await Promise.all([
      listRoutes({ operatorId: user.id }),
      listStops(),
      listDrivers({ operatorId: user.id }),
    ]);
    return { routes, stops, drivers };
  }, [user.id]);

  const routeMap = useMemo(() => new Map((meta.data?.routes ?? []).map((r) => [r.id, r])), [meta.data?.routes]);
  const driverMap = useMemo(() => new Map((meta.data?.drivers ?? []).map((d) => [d.id, d])), [meta.data?.drivers]);

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (statusFilter === 'online' && !v.online) return false;
      if (statusFilter === 'offline' && v.online) return false;
      if (statusFilter === 'maintenance' && v.status !== 'maintenance') return false;
      if (search) {
        const q = search.toLowerCase();
        const rName = routeMap.get(v.routeId)?.name.toLowerCase() ?? '';
        const dName = (v.driverId ? driverMap.get(v.driverId)?.name.toLowerCase() : '') ?? '';
        if (!v.plate.toLowerCase().includes(q) && !rName.includes(q) && !dName.includes(q)) return false;
      }
      return true;
    });
  }, [vehicles, statusFilter, search, routeMap, driverMap]);

  const selected = useMemo(
    () => vehicles.find((v) => v.id === selectedId) ?? filtered[0],
    [vehicles, filtered, selectedId],
  );

  const routeIds = useMemo(
    () => (showRoutes ? (meta.data?.routes ?? []).map((r) => r.id) : []),
    [showRoutes, meta.data?.routes],
  );

  const stops = useMemo(
    () => (showStops ? meta.data?.stops ?? [] : []),
    [showStops, meta.data?.stops],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Live fleet map', 'लाइभ फ्लीट नक्सा')}
        subtitle={tr('वास्तविक समयमा सवारी साधन ट्र्याकिङ', 'Real-time GPS tracking across your active routes')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={showRoutes ? 'secondary' : 'outline'}
              onClick={() => setShowRoutes((s) => !s)}
            >
              <Navigation className="h-3.5 w-3.5" /> {tr('Routes', 'रुटहरू')}
            </Button>
            <Button
              size="sm"
              variant={showStops ? 'secondary' : 'outline'}
              onClick={() => setShowStops((s) => !s)}
            >
              <MapPin className="h-3.5 w-3.5" /> {tr('Stops', 'स्टपहरू')}
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card flex flex-col overflow-hidden lg:col-span-4 lg:h-[620px]">
          <div className="space-y-2 border-b border-black/5 p-3 dark:border-white/10">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                aria-label={tr('Search vehicles', 'सवारी खोज्नुहोस्')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr('Plate, route, driver…', 'नम्बर, रुट, चालक…')}
                className="input-base pl-9 text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  ['all', tr('All', 'सबै')],
                  ['online', tr('Online', 'अनलाइन')],
                  ['offline', tr('Offline', 'अफलाइन')],
                  ['maintenance', tr('Maint.', 'मर्मत')],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-semibold transition',
                    statusFilter === key
                      ? 'bg-primary text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {filtered.length === 0 ? (
              <EmptyState title={tr('No vehicles match', 'कुनै सवारी मिलेन')} />
            ) : (
              filtered.map((v) => {
                const r = routeMap.get(v.routeId);
                const isSelected = selected?.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedId(v.id)}
                    className={cn(
                      'w-full rounded-xl border p-3 text-left transition',
                      !v.online && 'opacity-60 grayscale',
                      isSelected
                        ? 'border-primary bg-primary/5 dark:border-primary dark:bg-primary/10'
                        : 'border-black/5 bg-white hover:bg-slate-50 dark:border-white/10 dark:bg-navy-600/40 dark:hover:bg-white/5',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{v.plate}</span>
                      <Badge tone={v.online ? statusTone('active') : 'neutral'} dot>
                        {v.online ? tr('Live', 'लाइभ') : tr('Offline', 'अफलाइन')}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'ne' ? r?.nameNe ?? r?.name : r?.name}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      <span>{Math.round(v.speed)} km/h</span>
                      <span>
                        {v.load}/{v.capacity} {tr('pax', 'यात्रु')}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-8">
          <div className="card overflow-hidden p-2">
            <LiveMap
              vehicles={filtered}
              stops={stops}
              routeIds={routeIds}
              selectedVehicleId={selected?.id}
              followVehicleId={selected?.id}
              onVehicleClick={(v) => setSelectedId(v.id)}
              height={470}
            />
          </div>

          {selected && (
            <div className="card flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">{selected.plate}</h2>
                  <Badge tone={statusTone(selected.status)}>{selected.status}</Badge>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tr('Driver', 'चालक')}:{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {selected.driverId ? driverMap.get(selected.driverId)?.name ?? selected.driverId : tr('Unassigned', 'तोकिएको छैन')}
                  </span>
                  {' · '}
                  {routeMap.get(selected.routeId)?.name}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-700 dark:text-slate-200">
                <span className="flex items-center gap-1">
                  <Gauge className="h-4 w-4 text-primary" /> {Math.round(selected.speed)} km/h
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4 text-secondary dark:text-blue-300" /> {selected.load}/{selected.capacity}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-4 w-4 text-success" />{' '}
                  {selected.etaMin !== undefined ? `ETA ${selected.etaMin} min` : tr('No active ETA', 'ETA छैन')}
                </span>
                <Button size="sm" onClick={() => navigate(`/operator/trip-replay?vehicleId=${selected.id}`)}>
                  <History className="h-4 w-4" /> {tr('Replay this vehicle', 'रिप्ले हेर्नुहोस्')}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
