import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Accessibility, LocateFixed, MapPin, Navigation, Search } from 'lucide-react';
import { useT } from '@/i18n';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useQuery } from '@/services/db';
import { nearbyStops } from '@/services/routeService';
import { useBookingStore } from '@/store/bookingStore';
import { cn } from '@/utils/format';
import LiveMap from '@/components/map/LiveMap';
import Input from '@/components/common/Input';
import QueryView from '@/components/common/QueryView';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';

export default function Stops() {
  const { tr, lang } = useT();
  const nav = useNavigate();
  const { lat, lng, locate, status } = useGeolocation();
  const draft = useBookingStore();
  const [search, setSearch] = useState('');
  const [accessibleOnly, setAccessibleOnly] = useState(false);

  const stopsQ = useQuery(() => nearbyStops(lat, lng, 30), [lat, lng]);

  const filtered = useMemo(() => {
    return (stopsQ.data ?? []).filter((s) => {
      if (accessibleOnly && !s.accessible) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return s.name.toLowerCase().includes(q) || s.nameNe.includes(search) || s.city.toLowerCase().includes(q);
    });
  }, [stopsQ.data, accessibleOnly, search]);

  const goFromHere = (stopId: string) => {
    draft.set({ fromId: stopId });
    nav('/app/search');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {tr('Nearby Stops', 'नजिकका स्टपहरू')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {status === 'granted' ? tr('Using your GPS location', 'तपाईंको GPS स्थान अनुसार') : tr('Centered on Kathmandu', 'काठमाडौं केन्द्रित')}
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={locate}>
          <LocateFixed className="h-4 w-4" />
          {tr('Locate', 'स्थान')}
        </Button>
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            icon={<Search className="h-4 w-4" />}
            placeholder={tr('Filter stops...', 'स्टप खोज्नुहोस्...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          type="button"
          aria-pressed={accessibleOnly}
          onClick={() => setAccessibleOnly((v) => !v)}
          className={cn(
            'flex shrink-0 items-center gap-1 rounded-xl border px-3 text-xs font-bold transition',
            accessibleOnly
              ? 'border-primary bg-primary text-white'
              : 'border-black/10 bg-white text-slate-700 dark:border-white/15 dark:bg-navy-700 dark:text-slate-200',
          )}
        >
          <Accessibility className="h-4 w-4" />
          {tr('Accessible', 'ह्वीलचेयर')}
        </button>
      </div>

      <LiveMap height={200} center={[lat, lng]} zoom={13} stops={filtered} />

      <QueryView q={stopsQ} skeleton={<SkeletonCards count={3} />}>
        {() =>
          filtered.length === 0 ? (
            <EmptyState title={tr('No matching stops', 'कुनै स्टप भेटिएन')} />
          ) : (
            <div className="space-y-2.5">
              {filtered.map((s) => (
                <div key={s.id} className="card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 shrink-0 text-primary" />
                        <h2 className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                          {lang === 'ne' ? s.nameNe : s.name}
                        </h2>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {s.city} · {s.distanceKm.toFixed(2)} km
                      </p>
                    </div>
                    {s.accessible && (
                      <Badge tone="secondary">
                        <Accessibility className="h-3 w-3" />
                        {tr('Accessible', 'पहुँचयोग्य')}
                      </Badge>
                    )}
                  </div>

                  {s.routes.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {s.routes.map((r) => (
                        <Badge key={r.id} tone="neutral">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: r.color }} />
                          {lang === 'ne' ? r.nameNe : r.name}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="mt-3">
                    <Button size="sm" variant="outline" full onClick={() => goFromHere(s.id)}>
                      <Navigation className="h-3.5 w-3.5" />
                      {tr('Go from here', 'यहाँबाट जानुहोस्')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </QueryView>
    </div>
  );
}
