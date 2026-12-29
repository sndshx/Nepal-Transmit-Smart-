import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Eye, Gauge, Navigation, Radio, Route as RouteIcon } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import LiveMap from '@/components/map/LiveMap';
import NoVehicleState from '@/components/driver/NoVehicleState';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useFleetStore, useLiveVehicles } from '@/store/fleetStore';
import { mockSocket } from '@/realtime/mockSocket';
import { cols } from '@/services/collections';
import { toast } from '@/store/notificationStore';
import { fmtTime } from '@/utils/format';

export default function Location() {
  const user = useCurrentUser();
  const { tr } = useT();
  const vehicles = useLiveVehicles((v) => v.driverId === user.id);
  const vehicle = vehicles[0];
  const livePos = useFleetStore((s) => (vehicle ? s.live[vehicle.id] : undefined));
  const [, setTick] = useState(0);

  if (!vehicle) {
    return (
      <div className="space-y-4">
        <PageHeader title={tr('GPS location', 'GPS स्थान')} subtitle={tr('लाइभ स्थान र प्रसारण', 'लाइभ स्थान र प्रसारण')} />
        <Card padded={false}><NoVehicleState /></Card>
      </div>
    );
  }

  const broadcasting = mockSocket.isBroadcasting(vehicle.id);
  const route = cols.routes.get(vehicle.routeId);
  const stops = (route?.stopIds ?? []).map((id) => cols.stops.get(id)).filter((s): s is NonNullable<typeof s> => !!s);

  const toggleGps = () => {
    const next = !broadcasting;
    mockSocket.setBroadcast(vehicle.id, next);
    setTick((t) => t + 1);
    toast.info(
      next ? tr('GPS broadcasting ON', 'GPS प्रसारण चालु भयो') : tr('GPS broadcasting OFF', 'GPS प्रसारण बन्द भयो'),
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('GPS location', 'GPS स्थान')}
        subtitle={tr('तपाईंको गाडीको लाइभ स्थान', 'तपाईंको गाडीको लाइभ स्थान')}
        actions={
          <Badge tone={vehicle.online ? 'success' : 'neutral'} dot>
            {vehicle.online ? tr('Online', 'अनलाइन') : tr('Offline', 'अफलाइन')}
          </Badge>
        }
      />

      {/* Simulated GPS toggle */}
      <Card className="flex items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${broadcasting ? 'bg-success/15 text-success' : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400'}`}>
            <Radio className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">
              {tr('Simulated GPS', 'सिमुलेटेड GPS')}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {broadcasting ? tr('Broadcasting live coordinates', 'लाइभ स्थान पठाइँदैछ') : tr('Location paused', 'स्थान रोकिएको छ')}
            </p>
          </div>
        </div>
        <Button variant={broadcasting ? 'danger' : 'success'} size="sm" onClick={toggleGps}>
          {broadcasting ? tr('Turn off', 'बन्द गर्नुहोस्') : tr('Turn on', 'चालु गर्नुहोस्')}
        </Button>
      </Card>

      {/* Live map following own vehicle */}
      <LiveMap
        height={260}
        vehicles={[vehicle]}
        stops={stops}
        routeIds={route ? [route.id] : []}
        followVehicleId={vehicle.id}
        selectedVehicleId={vehicle.id}
      />

      {/* Telemetry */}
      <div className="grid grid-cols-3 gap-2.5">
        <Card padded={false} className="p-3 text-center">
          <Gauge className="mx-auto h-4 w-4 text-primary" />
          <p className="mt-1 text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
            {vehicle.speed} km/h
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{tr('Speed', 'गति')}</p>
        </Card>
        <Card padded={false} className="p-3 text-center">
          <Compass className="mx-auto h-4 w-4 text-secondary" />
          <p className="mt-1 text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
            {Math.round(vehicle.heading)}°
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{tr('Heading', 'दिशा')}</p>
        </Card>
        <Card padded={false} className="p-3 text-center">
          <Navigation className="mx-auto h-4 w-4 text-success" />
          <p className="mt-1 text-xs font-extrabold tabular-nums text-slate-900 dark:text-white">
            {livePos?.at ? fmtTime(new Date(livePos.at).toISOString()) : tr('Just now', 'भर्खरै')}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{tr('Updated', 'अद्यावधिक')}</p>
        </Card>
      </div>

      {/* Who can see you */}
      <Card title={tr('Who can see your location', 'तपाईंको स्थान कसले देख्न सक्छ')}>
        <div className="flex flex-wrap gap-2">
          <Badge tone="primary"><Eye className="h-3 w-3" />{tr('Passengers on route', 'रुटका यात्रुहरू')}</Badge>
          <Badge tone="secondary"><Eye className="h-3 w-3" />{tr('Fleet operator', 'अपरेटर')}</Badge>
          <Badge tone="neutral"><Eye className="h-3 w-3" />{tr('System admin', 'प्रशासक')}</Badge>
        </div>
        <Link
          to="/driver/route"
          className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-primary/10 py-2.5 text-xs font-bold text-primary transition hover:bg-primary/15"
        >
          <RouteIcon className="h-4 w-4" />
          {tr('Open route & stops checklist', 'रुट र स्टप सूची खोल्नुहोस्')}
        </Link>
      </Card>
    </div>
  );
}
