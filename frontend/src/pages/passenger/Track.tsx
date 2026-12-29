import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bell, BellRing, CheckCircle2, Gauge, Phone, QrCode, Share2, ShieldAlert, Users } from 'lucide-react';
import { useT } from '@/i18n';
import { useLiveVehicles } from '@/store/fleetStore';
import { useQuery } from '@/services/db';
import { listTrips } from '@/services/tripService';
import { cols } from '@/services/collections';
import { haversineKm, smartEtaMinutes } from '@/utils/eta';
import { toast } from '@/store/notificationStore';
import LiveMap from '@/components/map/LiveMap';
import Select from '@/components/common/Select';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import EmptyState from '@/components/common/EmptyState';

export default function Track() {
  const { vehicleId = '' } = useParams();
  const { tr, lang } = useT();
  const vehicles = useLiveVehicles();
  const vehicle = vehicles.find((v) => v.id === vehicleId);

  const tripsQ = useQuery(() => listTrips({ vehicleId }), [vehicleId]);
  const activeTrip = useMemo(() => {
    const all = tripsQ.data ?? [];
    return all.find((t) => t.status === 'ongoing') ?? all.find((t) => t.status === 'scheduled') ?? all[0];
  }, [tripsQ.data]);

  const route = vehicle ? cols.routes.get(activeTrip?.routeId ?? vehicle.routeId) : undefined;
  const driver = cols.users.get(activeTrip?.driverId ?? vehicle?.driverId ?? '');
  const stops = useMemo(
    () => (route ? route.stopIds.map((id) => cols.stops.get(id)).filter((s): s is NonNullable<typeof s> => !!s) : []),
    [route],
  );

  const [alarmStopId, setAlarmStopId] = useState('');
  const [alarmArmed, setAlarmArmed] = useState(false);
  const [alarmFired, setAlarmFired] = useState(false);

  useEffect(() => {
    if (!alarmStopId && stops.length > 0) {
      setAlarmStopId(stops[stops.length - 1].id);
    }
  }, [stops, alarmStopId]);

  const targetStop = stops.find((s) => s.id === alarmStopId);
  const distKm = vehicle && targetStop ? haversineKm({ lat: vehicle.lat, lng: vehicle.lng }, targetStop) : null;
  const etaMin = vehicle
    ? vehicle.etaMin ?? (route ? smartEtaMinutes(route, activeTrip, distKm ? Math.min(1, distKm / Math.max(1, route.distanceKm)) : 0.4) : 10)
    : null;

  useEffect(() => {
    if (!alarmArmed || alarmFired || !vehicle || !targetStop || distKm === null || etaMin === null) return;
    if (distKm <= 0.8 || etaMin <= 2) {
      setAlarmFired(true);
      setAlarmArmed(false);
      const msg = tr(
        `Approaching ${targetStop.name}! Get ready to alight.`,
        `${targetStop.nameNe} नजिक आइपुग्यो! ओर्लन तयार हुनुहोस्।`,
      );
      toast.success(tr('Destination Alarm', 'गन्तव्य अलार्म'), msg);
      if ('vibrate' in navigator) navigator.vibrate?.([250, 120, 250]);
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Nepal Transit Smart', { body: msg });
      }
    }
  }, [alarmArmed, alarmFired, vehicle, targetStop, distKm, etaMin, tr]);

  const toggleAlarm = async () => {
    if (!alarmArmed && 'Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission().catch(() => {});
    }
    setAlarmFired(false);
    setAlarmArmed((v) => !v);
  };

  if (!vehicle) {
    return <EmptyState title={tr('Vehicle not found', 'सवारी भेटिएन')} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {tr('Live Tracking', 'प्रत्यक्ष ट्र्याकिङ')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {vehicle.plate} · {route ? (lang === 'ne' ? route.nameNe : route.name) : ''}
          </p>
        </div>
        <Badge tone={vehicle.online ? 'success' : 'neutral'}>
          {vehicle.online ? tr('Live GPS', 'लाइभ GPS') : tr('Last known', 'अन्तिम स्थान')}
        </Badge>
      </div>

      {/* Live Map */}
      <LiveMap
        height={240}
        vehicles={vehicles}
        stops={stops}
        routeIds={route ? [route.id] : []}
        highlightStopIds={alarmStopId ? [alarmStopId] : []}
        selectedVehicleId={vehicle.id}
        followVehicleId={vehicle.id}
      />

      {/* Live telemetry */}
      <div className="grid grid-cols-3 gap-2">
        <div className="card p-3 text-center">
          <span className="block text-[10px] font-bold uppercase text-slate-400">{tr('ETA', 'अनुमानित समय')}</span>
          <span className="text-base font-extrabold text-primary">{etaMin ?? '—'} min</span>
        </div>
        <div className="card p-3 text-center">
          <span className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-slate-400">
            <Gauge className="h-3 w-3" />
            {tr('Speed', 'गति')}
          </span>
          <span className="text-base font-extrabold text-slate-900 dark:text-white">{Math.round(vehicle.speed)} km/h</span>
        </div>
        <div className="card p-3 text-center">
          <span className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-slate-400">
            <Users className="h-3 w-3" />
            {tr('Load', 'यात्रु')}
          </span>
          <span className="text-base font-extrabold text-slate-900 dark:text-white">
            {vehicle.load}/{vehicle.capacity}
          </span>
        </div>
      </div>

      {/* Driver info */}
      {driver && (
        <div className="card flex items-center justify-between gap-3 p-3.5">
          <div>
            <p className="text-[10px] font-bold uppercase text-slate-400">{tr('Driver', 'चालक')}</p>
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">{driver.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{driver.phone}</p>
          </div>
          <a
            href={`tel:${driver.phone}`}
            aria-label={tr('Call driver', 'चालकलाई फोन गर्नुहोस्')}
            className="rounded-xl border border-black/10 p-2.5 text-primary hover:bg-primary/10 dark:border-white/15"
          >
            <Phone className="h-4 w-4" />
          </a>
        </div>
      )}

      {/* Destination Alarm */}
      <div className="card space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
            <Bell className="h-4 w-4 text-primary" />
            {tr('Destination Alarm', 'गन्तव्य अलार्म')}
          </h2>
          {distKm !== null && (
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {distKm.toFixed(2)} km {tr('away', 'टाढा')}
            </span>
          )}
        </div>

        {alarmFired && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
          >
            <BellRing className="h-4 w-4 shrink-0" />
            {tr(
              `You are near ${targetStop?.name ?? 'your stop'}! Prepare to get off.`,
              `तपाईं ${targetStop?.nameNe ?? 'गन्तव्य'} नजिक पुग्नुभयो! ओर्लन तयार हुनुहोस्।`,
            )}
          </div>
        )}

        <Select
          label={tr('Alert me before stop', 'स्टप आउनुअघि सचेत गराउनुहोस्')}
          value={alarmStopId}
          onChange={(e) => {
            setAlarmStopId(e.target.value);
            setAlarmFired(false);
          }}
          options={stops.map((s) => ({ value: s.id, label: lang === 'ne' ? s.nameNe : s.name }))}
        />

        <Button
          full
          variant={alarmArmed ? 'success' : 'outline'}
          onClick={toggleAlarm}
          disabled={!alarmStopId}
        >
          {alarmArmed ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              {tr('Alarm Armed (≤ 800m or ≤ 2 min)', 'अलार्म सक्रिय छ')}
            </>
          ) : (
            <>
              <Bell className="h-4 w-4" />
              {tr('Set Destination Alarm', 'गन्तव्य अलार्म सेट गर्नुहोस्')}
            </>
          )}
        </Button>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2">
        <Link to="/app/boarding">
          <Button full>
            <QrCode className="h-4 w-4" />
            {tr('I have boarded', 'म गाडीमा चढें')}
          </Button>
        </Link>
        <Link to={`/app/share/${activeTrip?.id ?? 'live'}`}>
          <Button full variant="secondary">
            <Share2 className="h-4 w-4" />
            {tr('Share trip', 'यात्रा सेयर')}
          </Button>
        </Link>
        <Link to="/app/sos" className="col-span-2">
          <Button full variant="danger">
            <ShieldAlert className="h-4 w-4" />
            {tr('SOS Emergency', 'आकस्मिक SOS')}
          </Button>
        </Link>
      </div>
    </div>
  );
}
