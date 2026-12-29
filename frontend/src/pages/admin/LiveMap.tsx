import { useMemo, useState } from 'react';
import { CircleMarker, Popup } from 'react-leaflet';
import { AlertTriangle, Bus, Gauge, Users, X } from 'lucide-react';
import Badge, { statusTone } from '@/components/common/Badge';
import Card from '@/components/common/Card';
import PageHeader from '@/components/common/PageHeader';
import Select from '@/components/common/Select';
import LiveMapComponent from '@/components/map/LiveMap';
import { useRealtime } from '@/hooks/useRealtime';
import { useT } from '@/i18n';
import { cols } from '@/services/collections';
import { useQuery } from '@/services/db';
import { listSos } from '@/services/sosService';
import { useLiveVehicles } from '@/store/fleetStore';
import { toast } from '@/store/notificationStore';

export default function LiveMap() {
  const { tr } = useT();
  const vehicles = useLiveVehicles();
  const sosQ = useQuery(() => listSos(), []);

  const [routeFilter, setRouteFilter] = useState('all');
  const [operatorFilter, setOperatorFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);

  useRealtime('sos:alert', (alert) => {
    sosQ.reload();
    toast.error(tr('New SOS Alert', 'नयाँ SOS अलर्ट'), `${alert.userName}: ${alert.message}`);
  });

  const routes = cols.routes.all();
  const operators = cols.users.all().filter((u) => u.role === 'operator');

  const filtered = useMemo(
    () =>
      vehicles.filter((v) => {
        if (routeFilter !== 'all' && v.routeId !== routeFilter) return false;
        if (operatorFilter !== 'all' && v.operatorId !== operatorFilter) return false;
        if (statusFilter !== 'all' && v.status !== statusFilter) return false;
        return true;
      }),
    [vehicles, routeFilter, operatorFilter, statusFilter],
  );

  const activeSos = (sosQ.data ?? []).filter((s) => s.status !== 'resolved');
  const selected = vehicles.find((v) => v.id === selectedId);
  const selectedRoute = selected ? cols.routes.get(selected.routeId) : undefined;
  const selectedDriver = selected?.driverId ? cols.users.get(selected.driverId) : undefined;
  const selectedOperator = selected ? cols.users.get(selected.operatorId) : undefined;

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Live Fleet Map', 'प्रत्यक्ष सवारी नक्सा')}
        subtitle={tr('देशभरका सबै सवारी र SOS अलर्टको वास्तविक समय ट्र्याकिङ', 'देशभरका सबै सवारी र SOS अलर्टको वास्तविक समय ट्र्याकिङ')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="secondary">{tr('Total', 'जम्मा')}: {filtered.length}</Badge>
            <Badge tone="success" dot>{tr('Active', 'सक्रिय')}: {filtered.filter((v) => v.status === 'active').length}</Badge>
            <Badge tone="warning">{tr('Maintenance', 'मर्मत')}: {filtered.filter((v) => v.status === 'maintenance').length}</Badge>
            <Badge tone="danger" dot>{tr('Active SOS', 'सक्रिय SOS')}: {activeSos.length}</Badge>
          </div>
        }
      />

      <div className="card grid gap-3 p-3 sm:grid-cols-3">
        <Select
          aria-label={tr('Filter by route', 'रुट अनुसार छान्नुहोस्')}
          value={routeFilter}
          onChange={(e) => setRouteFilter(e.target.value)}
          options={[
            { value: 'all', label: tr('All routes', 'सबै रुट') },
            ...routes.map((r) => ({ value: r.id, label: r.name })),
          ]}
        />
        <Select
          aria-label={tr('Filter by operator', 'सञ्चालक अनुसार छान्नुहोस्')}
          value={operatorFilter}
          onChange={(e) => setOperatorFilter(e.target.value)}
          options={[
            { value: 'all', label: tr('All operators', 'सबै सञ्चालक') },
            ...operators.map((o) => ({ value: o.id, label: o.name })),
          ]}
        />
        <Select
          aria-label={tr('Filter by status', 'स्थिति अनुसार छान्नुहोस्')}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: 'all', label: tr('All statuses', 'सबै स्थिति') },
            { value: 'active', label: tr('Active', 'सक्रिय') },
            { value: 'idle', label: tr('Idle', 'निष्क्रिय') },
            { value: 'maintenance', label: tr('Maintenance', 'मर्मत') },
          ]}
        />
      </div>

      <div className="relative">
        <LiveMapComponent
          vehicles={filtered}
          routeIds={routeFilter === 'all' ? routes.map((r) => r.id) : [routeFilter]}
          selectedVehicleId={selectedId}
          onVehicleClick={(v) => setSelectedId(v.id)}
          height="calc(100vh - 280px)"
          className="min-h-[480px] border border-black/5 shadow-soft dark:border-white/10"
        >
          {activeSos.map((s) => (
            <CircleMarker
              key={s.id}
              center={[s.lat, s.lng]}
              radius={16}
              className="animate-pulse"
              pathOptions={{ color: '#DC143C', fillColor: '#DC143C', fillOpacity: 0.45, weight: 3 }}
            >
              <Popup>
                <div className="text-xs">
                  <p className="font-bold text-danger">🚨 SOS: {s.userName}</p>
                  <p>{s.message}</p>
                  <p className="text-slate-500">{s.status}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </LiveMapComponent>

        {selected && (
          <div className="absolute right-4 top-4 z-[1000] w-80 max-w-[calc(100%-2rem)]">
            <Card
              title={selected.plate}
              action={
                <button
                  type="button"
                  onClick={() => setSelectedId(undefined)}
                  aria-label={tr('Close vehicle panel', 'प्यानल बन्द गर्नुहोस्')}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              }
            >
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <Badge tone={statusTone(selected.status)} dot>{selected.status}</Badge>
                  <span className="text-xs font-semibold uppercase text-slate-400">{selected.type}</span>
                </div>
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {selectedRoute?.name ?? tr('Unassigned route', 'रुट नतोकिएको')}
                </p>
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-white/5">
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    <span>{selected.load}/{selected.capacity}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-secondary dark:text-blue-300" />
                    <span>{Math.round(selected.speed)} km/h</span>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <p className="flex items-center gap-1.5">
                    <Bus className="h-3.5 w-3.5 text-slate-400" />
                    {tr('Operator', 'सञ्चालक')}: {selectedOperator?.name ?? '-'}
                  </p>
                  <p>{tr('Driver', 'चालक')}: {selectedDriver?.name ?? tr('Unassigned', 'नतोकिएको')}</p>
                  {selected.etaMin !== undefined && (
                    <p>{tr('ETA next stop', 'अर्को स्टप ETA')}: {selected.etaMin} min</p>
                  )}
                  {!selected.online && (
                    <p className="inline-flex items-center gap-1 font-semibold text-warning">
                      <AlertTriangle className="h-3.5 w-3.5" /> {tr('GPS Offline', 'GPS अफलाइन')}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
