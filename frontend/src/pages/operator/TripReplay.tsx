import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import { listVehicles } from '@/services/vehicleService';
import { listTrips } from '@/services/tripService';
import { listRoutes, listStops } from '@/services/routeService';
import { fmtDateTime } from '@/utils/format';
import PageHeader from '@/components/common/PageHeader';
import Select from '@/components/common/Select';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import TripReplayPlayer from '@/components/operator/TripReplayPlayer';

export default function TripReplay() {
  const { tr, lang } = useT();
  const user = useCurrentUser();
  const [params] = useSearchParams();
  const initialVehicleId = params.get('vehicleId') ?? '';

  const [vehicleId, setVehicleId] = useState(initialVehicleId);
  const [tripId, setTripId] = useState('');

  const q = useQuery(async () => {
    const [vehicles, trips, routes, stops] = await Promise.all([
      listVehicles({ operatorId: user.id }),
      listTrips({ operatorId: user.id }),
      listRoutes({ operatorId: user.id }),
      listStops(),
    ]);
    return { vehicles, trips, routes, stops };
  }, [user.id]);

  useEffect(() => {
    if (!q.data) return;
    if (!vehicleId || !q.data.vehicles.some((v) => v.id === vehicleId)) {
      setVehicleId(initialVehicleId && q.data.vehicles.some((v) => v.id === initialVehicleId) ? initialVehicleId : q.data.vehicles[0]?.id ?? '');
    }
  }, [q.data, vehicleId, initialVehicleId]);

  const vehicleTrips = useMemo(() => {
    if (!q.data || !vehicleId) return [];
    return q.data.trips.filter((t) => t.vehicleId === vehicleId);
  }, [q.data, vehicleId]);

  useEffect(() => {
    if (vehicleTrips.length && !vehicleTrips.some((t) => t.id === tripId)) {
      const completed = vehicleTrips.find((t) => t.status === 'completed');
      setTripId(completed?.id ?? vehicleTrips[0].id);
    } else if (!vehicleTrips.length) {
      setTripId('');
    }
  }, [vehicleTrips, tripId]);

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Trip replay', 'यात्रा रिप्ले')}
        subtitle={tr('सवारी मार्ग र गति इतिहास पुनः अवलोकन', 'Replay vehicle movement, speed spikes and stop arrivals')}
      />

      <QueryView q={q}>
        {({ vehicles, routes, stops }) => {
          const vehicle = vehicles.find((v) => v.id === vehicleId);
          if (!vehicle) {
            return <EmptyState title={tr('No vehicles available', 'कुनै सवारी उपलब्ध छैन')} />;
          }
          const trip = vehicleTrips.find((t) => t.id === tripId);
          const route = routes.find((r) => r.id === (trip?.routeId ?? vehicle.routeId));

          return (
            <div className="space-y-4">
              <div className="card grid gap-3 p-4 sm:grid-cols-2">
                <Select
                  label={tr('Vehicle', 'सवारी')}
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                  options={vehicles.map((v) => ({ value: v.id, label: `${v.plate} (${v.type})` }))}
                />
                <Select
                  label={tr('Trip', 'यात्रा')}
                  value={tripId}
                  onChange={(e) => setTripId(e.target.value)}
                  options={
                    vehicleTrips.length
                      ? vehicleTrips.map((t) => ({
                          value: t.id,
                          label: `${fmtDateTime(t.departure)} · ${t.status}`,
                        }))
                      : [{ value: '', label: tr('Default route simulation', 'रुट सिमुलेसन') }]
                  }
                />
              </div>

              {route && (
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {tr('Route', 'रुट')}: <span className="text-slate-800 dark:text-slate-200">{lang === 'ne' ? route.nameNe : route.name}</span>
                </p>
              )}

              <TripReplayPlayer vehicle={vehicle} route={route} trip={trip} stops={stops} />
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
