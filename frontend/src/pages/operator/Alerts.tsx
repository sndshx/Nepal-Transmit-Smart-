import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, Clock, FileWarning, History, MapPin, ShieldAlert, Truck, Users, Wrench } from 'lucide-react';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useRealtime } from '@/hooks/useRealtime';
import { useQuery } from '@/services/db';
import { listSos } from '@/services/sosService';
import { listMaintenance, listVehicles } from '@/services/vehicleService';
import { listTrips } from '@/services/tripService';
import { listRoutes } from '@/services/routeService';
import { toast } from '@/store/notificationStore';
import { cn, timeAgo } from '@/utils/format';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';

type Severity = 'critical' | 'warning' | 'info';

interface AlertItem {
  id: string;
  kind: 'sos' | 'expiry' | 'service' | 'delay' | 'crowding';
  severity: Severity;
  title: string;
  detail: string;
  time: string;
  vehicleId?: string;
}

export default function Alerts() {
  const { tr } = useT();
  const user = useCurrentUser();
  const navigate = useNavigate();

  const [severityFilter, setSeverityFilter] = useState<'all' | Severity>('all');
  const [acknowledged, setAcknowledged] = useState<string[]>([]);
  const [liveSosBanner, setLiveSosBanner] = useState<string | null>(null);

  const q = useQuery(async () => {
    const [sos, vehicles, maintenance, trips, routes] = await Promise.all([
      listSos(),
      listVehicles({ operatorId: user.id }),
      listMaintenance(user.id),
      listTrips({ operatorId: user.id }),
      listRoutes({ operatorId: user.id }),
    ]);
    return { sos, vehicles, maintenance, trips, routes };
  }, [user.id]);

  useRealtime('sos:alert', (alert) => {
    setLiveSosBanner(`${alert.userName}: ${alert.message}`);
    toast.error(tr('🚨 Live SOS Alert!', '🚨 प्रत्यक्ष SOS चेतावनी!'), `${alert.userName}: ${alert.message}`);
    q.reload();
  });

  const alerts = useMemo<AlertItem[]>(() => {
    if (!q.data) return [];
    const { sos, vehicles, maintenance, trips, routes } = q.data;
    const routeMap = new Map(routes.map((r) => [r.id, r]));
    const vehMap = new Map(vehicles.map((v) => [v.id, v]));
    const out: AlertItem[] = [];
    const now = Date.now();
    const todayIso = new Date().toISOString().slice(0, 10);

    for (const s of sos) {
      if (s.status === 'resolved') continue;
      if (s.vehicleId && !vehMap.has(s.vehicleId)) continue;
      out.push({
        id: `sos-${s.id}`,
        kind: 'sos',
        severity: 'critical',
        title: tr(`SOS: ${s.userName} (${s.role})`, `SOS: ${s.userName}`),
        detail: s.message,
        time: timeAgo(s.createdAt),
        vehicleId: s.vehicleId,
      });
    }

    for (const v of vehicles) {
      const daysIns = Math.ceil((new Date(v.insuranceExpiry).getTime() - now) / 864e5);
      if (daysIns <= 30) {
        out.push({
          id: `ins-${v.id}`,
          kind: 'expiry',
          severity: daysIns < 0 ? 'critical' : 'warning',
          title: tr(`Insurance expiry: ${v.plate}`, `बीमा म्याद: ${v.plate}`),
          detail: daysIns < 0
            ? tr(`Expired ${Math.abs(daysIns)} days ago`, `${Math.abs(daysIns)} दिन अघि म्याद सकियो`)
            : tr(`Expires in ${daysIns} days (${v.insuranceExpiry})`, `${daysIns} दिनमा म्याद सकिन्छ`),
          time: v.insuranceExpiry,
          vehicleId: v.id,
        });
      }

      if (v.nextService < todayIso) {
        out.push({
          id: `svc-${v.id}`,
          kind: 'service',
          severity: 'warning',
          title: tr(`Overdue service: ${v.plate}`, `मर्मत म्याद नाघ्यो: ${v.plate}`),
          detail: tr(`Scheduled service was due on ${v.nextService}`, `मर्मत मिति ${v.nextService} थियो`),
          time: v.nextService,
          vehicleId: v.id,
        });
      }

      if (v.capacity > 0 && v.load / v.capacity >= 0.85) {
        out.push({
          id: `crd-${v.id}`,
          kind: 'crowding',
          severity: 'info',
          title: tr(`High crowding on ${v.plate}`, `${v.plate} मा अत्यधिक भीड`),
          detail: tr(`${v.load}/${v.capacity} passengers on board (${Math.round((v.load / v.capacity) * 100)}%)`, `${v.load}/${v.capacity} यात्रु सवार`),
          time: tr('Live', 'लाइभ'),
          vehicleId: v.id,
        });
      }
    }

    for (const m of maintenance) {
      if (m.status !== 'done' && m.due < todayIso) {
        out.push({
          id: `mj-${m.id}`,
          kind: 'service',
          severity: 'warning',
          title: tr(`Overdue maintenance: ${vehMap.get(m.vehicleId)?.plate ?? m.vehicleId}`, `बाँकी मर्मत: ${m.title}`),
          detail: `${m.title} (due ${m.due})`,
          time: m.due,
          vehicleId: m.vehicleId,
        });
      }
    }

    for (const t of trips) {
      if (t.status !== 'cancelled' && t.status !== 'completed' && t.delayMin >= 5) {
        const r = routeMap.get(t.routeId);
        out.push({
          id: `del-${t.id}`,
          kind: 'delay',
          severity: t.delayMin >= 15 ? 'critical' : 'warning',
          title: tr(`Delayed trip (+${t.delayMin} min): ${r?.name ?? t.routeId}`, `यात्रा ढिलाइ (+${t.delayMin} मिनेट)`),
          detail: tr(`Vehicle ${vehMap.get(t.vehicleId)?.plate ?? t.vehicleId}`, `सवारी ${vehMap.get(t.vehicleId)?.plate ?? t.vehicleId}`),
          time: new Date(t.departure).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
          vehicleId: t.vehicleId,
        });
      }
    }

    return out
      .filter((a) => !acknowledged.includes(a.id))
      .filter((a) => severityFilter === 'all' || a.severity === severityFilter);
  }, [q.data, acknowledged, severityFilter, tr]);

  const acknowledge = (id: string) => {
    setAcknowledged((prev) => [...prev, id]);
    toast.info(tr('Alert acknowledged', 'चेतावनी स्वीकार गरियो'));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Alert center', 'चेतावनी केन्द्र')}
        subtitle={tr('SOS, म्याद समाप्ति, मर्मत, ढिलाइ र भीड सूचना', 'Live SOS alerts, document expiries, overdue services and trip delays')}
      />

      {liveSosBanner && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger bg-danger/15 px-4 py-3 text-danger animate-pulse"
        >
          <div className="flex items-center gap-2 font-bold">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <span>{tr('LIVE SOS ALERT:', 'प्रत्यक्ष SOS चेतावनी:')} {liveSosBanner}</span>
          </div>
          <Button size="sm" variant="danger" onClick={() => setLiveSosBanner(null)}>
            {tr('Dismiss banner', 'बन्द गर्नुहोस्')}
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', tr('All severities', 'सबै')],
            ['critical', tr('Critical', 'गम्भीर')],
            ['warning', tr('Warning', 'चेतावनी')],
            ['info', tr('Info', 'जानकारी')],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSeverityFilter(key)}
            className={cn(
              'rounded-xl px-3.5 py-1.5 text-xs font-bold transition',
              severityFilter === key
                ? 'bg-primary text-white shadow-soft'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <QueryView q={q}>
        {() =>
          alerts.length === 0 ? (
            <EmptyState
              title={tr('All clear!', 'सबै ठीक छ!')}
              message={tr('No active alerts matching this filter.', 'यो फिल्टरमा कुनै सक्रिय चेतावनी छैन।')}
            />
          ) : (
            <div className="space-y-3">
              {alerts.map((a) => (
                <div
                  key={a.id}
                  className={cn(
                    'card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center',
                    a.severity === 'critical' && 'border-l-4 border-l-danger',
                    a.severity === 'warning' && 'border-l-4 border-l-warning',
                    a.severity === 'info' && 'border-l-4 border-l-secondary',
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                        a.severity === 'critical'
                          ? 'bg-danger/10 text-danger'
                          : a.severity === 'warning'
                            ? 'bg-warning/15 text-amber-700 dark:text-amber-400'
                            : 'bg-secondary/10 text-secondary dark:text-blue-300',
                      )}
                    >
                      {a.kind === 'sos' && <ShieldAlert className="h-5 w-5" />}
                      {a.kind === 'expiry' && <FileWarning className="h-5 w-5" />}
                      {a.kind === 'service' && <Wrench className="h-5 w-5" />}
                      {a.kind === 'delay' && <Clock className="h-5 w-5" />}
                      {a.kind === 'crowding' && <Users className="h-5 w-5" />}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{a.title}</h3>
                        <Badge tone={a.severity === 'critical' ? 'danger' : a.severity === 'warning' ? 'warning' : 'secondary'}>
                          {a.severity}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{a.detail}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{a.time}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => navigate('/operator/live-map')}>
                      <MapPin className="h-3.5 w-3.5" /> {tr('View map', 'नक्सा')}
                    </Button>
                    {a.vehicleId && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => navigate(`/operator/trip-replay?vehicleId=${a.vehicleId}`)}>
                          <History className="h-3.5 w-3.5" /> {tr('Trip replay', 'रिप्ले')}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => navigate(`/operator/vehicles/${a.vehicleId}`)}>
                          <Truck className="h-3.5 w-3.5" /> {tr('Vehicle', 'सवारी')}
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="success" onClick={() => acknowledge(a.id)}>
                      <Check className="h-3.5 w-3.5" /> {tr('Acknowledge', 'स्वीकार')}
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
