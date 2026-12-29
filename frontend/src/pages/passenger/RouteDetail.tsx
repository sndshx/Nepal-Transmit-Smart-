import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Accessibility,
  Bookmark,
  Clock,
  Compass,
  GitCompare,
  MapPin,
  Navigation,
  Ticket,
} from 'lucide-react';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import { getRoute, isSaved, toggleSaved } from '@/services/routeService';
import { listTrips } from '@/services/tripService';
import { cols } from '@/services/collections';
import { useLiveVehicles } from '@/store/fleetStore';
import { useBookingStore } from '@/store/bookingStore';
import { calcFare, type PassengerType } from '@/utils/fare';
import { fmtDuration } from '@/utils/eta';
import { fmtTime, minutesUntil, npr } from '@/utils/format';
import { toast } from '@/store/notificationStore';
import LiveMap from '@/components/map/LiveMap';
import FareBreakdown from '@/components/passenger/FareBreakdown';
import CrowdBadge from '@/components/passenger/CrowdBadge';
import QueryView from '@/components/common/QueryView';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';

export default function RouteDetail() {
  const { id = '' } = useParams();
  const [searchParams] = useSearchParams();
  const selectedTripId = searchParams.get('tripId');
  const nav = useNavigate();
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const draft = useBookingStore();

  const [passengerType, setPassengerType] = useState<PassengerType>(draft.passengerType);
  const [seats, setSeats] = useState(1);
  const [saved, setSaved] = useState(() => isSaved(user.id, id));

  const routeQ = useQuery(() => getRoute(id), [id]);
  const tripsQ = useQuery(() => listTrips({ routeId: id, upcomingOnly: true }), [id]);
  const vehicles = useLiveVehicles((v) => v.routeId === id);

  const stops = useMemo(() => {
    if (!routeQ.data) return [];
    return routeQ.data.stopIds.map((sid) => cols.stops.get(sid)).filter((s): s is NonNullable<typeof s> => !!s);
  }, [routeQ.data]);

  const activeVehicle = vehicles.find((v) => v.online) ?? vehicles[0];
  const upcomingTrips = useMemo(
    () => (tripsQ.data ?? []).filter((t) => t.status === 'scheduled' || t.status === 'ongoing'),
    [tripsQ.data],
  );
  const primaryTrip = upcomingTrips.find((t) => t.id === selectedTripId) ?? upcomingTrips[0];

  const handleToggleSave = async () => {
    const next = await toggleSaved(user.id, id);
    setSaved(next);
    toast.success(next ? tr('Route saved', 'रुट सेभ गरियो') : tr('Removed from saved', 'सेभबाट हटाइयो'));
  };

  const bookTrip = (tripId: string) => {
    draft.set({ tripId, passengerType, seats: [] });
    nav(`/app/book/${tripId}`);
  };

  return (
    <QueryView q={routeQ} skeleton={<SkeletonCards count={4} />}>
      {(route) => {
        if (!route) {
          return <EmptyState title={tr('Route not found', 'रुट भेटिएन')} />;
        }
        const breakdown = calcFare(route, { seats, type: passengerType });

        return (
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: route.color }} />
                  <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {lang === 'ne' ? route.nameNe : route.name}
                  </h1>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {route.distanceKm} km · {fmtDuration(route.durationMin)} ·{' '}
                  {tr(`Every ${route.frequencyMin} min`, `हरेक ${route.frequencyMin} मिनेटमा`)}
                </p>
              </div>
              <button
                type="button"
                aria-label={saved ? tr('Unsave route', 'रुट हटाउनुहोस्') : tr('Save route', 'रुट सेभ गर्नुहोस्')}
                aria-pressed={saved}
                onClick={handleToggleSave}
                className="rounded-xl border border-black/10 bg-white p-2.5 text-primary shadow-soft dark:border-white/15 dark:bg-navy-700"
              >
                <Bookmark className={`h-5 w-5 ${saved ? 'fill-primary' : ''}`} />
              </button>
            </div>

            {/* Map */}
            <LiveMap
              height={220}
              routeIds={[route.id]}
              stops={stops}
              vehicles={vehicles}
              fitPoints={stops.map((s) => [s.lat, s.lng])}
            />

            {/* Quick action buttons */}
            <div className="grid grid-cols-2 gap-2">
              <Button
                full
                disabled={!primaryTrip}
                onClick={() => primaryTrip && bookTrip(primaryTrip.id)}
              >
                <Ticket className="h-4 w-4" />
                {tr('Book seat', 'सिट बुक गर्नुहोस्')}
              </Button>
              <Button
                full
                variant="secondary"
                disabled={!activeVehicle}
                onClick={() => activeVehicle && nav(`/app/track/${activeVehicle.id}`)}
              >
                <Navigation className="h-4 w-4" />
                {tr('Track vehicle', 'गाडी ट्र्याक')}
              </Button>
              <Link to="/app/compare" className="block">
                <Button full variant="outline" size="sm">
                  <GitCompare className="h-4 w-4" />
                  {tr('Compare', 'तुलना')}
                </Button>
              </Link>
              <Link to="/app/trip-planner" className="block">
                <Button full variant="outline" size="sm">
                  <Compass className="h-4 w-4" />
                  {tr('Trip planner', 'ट्रिप प्लानर')}
                </Button>
              </Link>
            </div>

            {/* Fare Breakdown */}
            <FareBreakdown
              breakdown={breakdown}
              passengerType={passengerType}
              onPassengerTypeChange={setPassengerType}
              seats={seats}
              onSeatsChange={setSeats}
            />

            {/* Upcoming trips */}
            <section className="space-y-2.5">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {tr('Upcoming trips', 'आगामी ट्रिपहरू')}
              </h2>
              <QueryView q={tripsQ} skeleton={<SkeletonCards count={2} />}>
                {() =>
                  upcomingTrips.length === 0 ? (
                    <EmptyState
                      title={tr('No upcoming trips', 'आगामी ट्रिप छैन')}
                      message={tr('Check back shortly for the next scheduled departure.', 'अर्को तालिकाको लागि केही बेरमा हेर्नुहोस्।')}
                    />
                  ) : (
                    <div className="space-y-2">
                      {upcomingTrips.map((t) => {
                        const left = t.seatsTotal - t.seatsTaken.length;
                        const eta = minutesUntil(t.departure);
                        return (
                          <div
                            key={t.id}
                            className="card flex items-center justify-between gap-3 p-3.5"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-2">
                                <Clock className="h-3.5 w-3.5 text-primary" />
                                <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                                  {fmtTime(t.departure)}
                                </span>
                                <Badge tone={eta <= 5 ? 'success' : 'neutral'}>
                                  {eta <= 0 ? tr('Now', 'अहिले') : `${eta} min`}
                                </Badge>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <CrowdBadge level={t.crowd} />
                                <span>
                                  {left} {tr('seats left', 'सिट बाँकी')}
                                </span>
                                <span>· {npr(breakdown.perSeat, lang)}</span>
                              </div>
                            </div>
                            <Button size="sm" disabled={left <= 0} onClick={() => bookTrip(t.id)}>
                              {tr('Book', 'बुक')}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )
                }
              </QueryView>
            </section>

            {/* Stop timeline */}
            <section className="card p-4">
              <h2 className="mb-3 text-sm font-extrabold text-slate-900 dark:text-white">
                {tr('Stops along this route', 'यो रुटका स्टपहरू')}
              </h2>
              <ol className="relative space-y-3 border-l-2 border-primary/30 pl-4">
                {stops.map((s, idx) => (
                  <li key={s.id} className="relative flex items-center justify-between gap-2">
                    <span className="absolute -left-[21px] h-2.5 w-2.5 rounded-full border-2 border-white bg-primary dark:border-navy-700" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {idx + 1}. {lang === 'ne' ? s.nameNe : s.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.city}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {s.accessible && (
                        <Badge tone="secondary">
                          <Accessibility className="h-3 w-3" />
                        </Badge>
                      )}
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        );
      }}
    </QueryView>
  );
}
