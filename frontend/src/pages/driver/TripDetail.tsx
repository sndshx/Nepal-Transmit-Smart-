import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Armchair, CheckCircle2, Clock, MapPin, Play, Route as RouteIcon, Square, Ticket, UsersRound } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge, { statusTone } from '@/components/common/Badge';
import EmptyState from '@/components/common/EmptyState';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { cols } from '@/services/collections';
import * as tripService from '@/services/tripService';
import { toast } from '@/store/notificationStore';
import { fmtTime, npr } from '@/utils/format';

export default function TripDetail() {
  const { id } = useParams<{ id: string }>();
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);

  const q = useQuery(() => tripService.getTrip(id ?? ''), [id]);

  const handleStart = async (tripId: string) => {
    setBusy(true);
    try {
      await tripService.startTrip(tripId, user.id);
      toast.success(tr('Trip started', 'यात्रा सुरु भयो'), tr('Passengers have been notified.', 'यात्रुहरूलाई सूचना पठाइएको छ।'));
      nav('/driver/location');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Could not start trip', 'यात्रा सुरु गर्न सकिएन'));
    } finally {
      setBusy(false);
    }
  };

  const handleEnd = async (tripId: string) => {
    setBusy(true);
    try {
      await tripService.endTrip(tripId, user.id);
      toast.success(tr('Trip completed', 'यात्रा पूरा भयो'), tr('Earnings updated.', 'आम्दानी अद्यावधिक गरियो।'));
      nav('/driver/earnings');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Could not end trip', 'यात्रा अन्त्य गर्न सकिएन'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Trip details', 'यात्रा विवरण')}
        subtitle={tr('रुट, स्टपहरू र सिट स्थिति', 'रुट, स्टपहरू र सिट स्थिति')}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={3} />}>
        {(trip) => {
          if (!trip) {
            return (
              <Card>
                <EmptyState
                  icon={<Ticket className="h-7 w-7" />}
                  title={tr('Trip not found', 'यात्रा फेला परेन')}
                  action={<Button onClick={() => nav('/driver/trips')}>{tr('Back to trips', 'यात्रामा फर्कनुहोस्')}</Button>}
                />
              </Card>
            );
          }

          const route = cols.routes.get(trip.routeId);
          const stops = (route?.stopIds ?? []).map((sid) => cols.stops.get(sid)).filter((s): s is NonNullable<typeof s> => !!s);
          const bookingsCount = cols.bookings.all().filter((b) => b.tripId === trip.id && b.status !== 'cancelled').length;

          return (
            <div className="space-y-4">
              {/* Summary card */}
              <Card>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge tone={statusTone(trip.status)} dot>{trip.status}</Badge>
                    <h2 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                      {lang === 'ne' ? (route?.nameNe ?? route?.name) : (route?.name ?? trip.routeId)}
                    </h2>
                  </div>
                  <p className="text-base font-extrabold text-primary">{npr(trip.fare, lang)}</p>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center dark:bg-white/5">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400">{tr('Departure', 'प्रस्थान')}</p>
                    <p className="mt-0.5 flex items-center justify-center gap-1 text-xs font-extrabold text-slate-900 dark:text-white">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                      {fmtTime(trip.departure)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400">{tr('Seats', 'सिट')}</p>
                    <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-white">
                      {trip.seatsTaken.length} / {trip.seatsTotal}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400">{tr('Bookings', 'बुकिङ')}</p>
                    <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-white">
                      {bookingsCount}
                    </p>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-4 space-y-2">
                  {trip.status === 'scheduled' && (
                    <Button variant="success" size="lg" full loading={busy} onClick={() => handleStart(trip.id)}>
                      <Play className="h-4 w-4 fill-current" />
                      {tr('Start trip', 'यात्रा सुरु गर्नुहोस्')}
                    </Button>
                  )}
                  {trip.status === 'ongoing' && (
                    <>
                      <Button variant="danger" size="lg" full loading={busy} onClick={() => handleEnd(trip.id)}>
                        <Square className="h-4 w-4 fill-current" />
                        {tr('End trip', 'यात्रा अन्त्य गर्नुहोस्')}
                      </Button>
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <Link to="/driver/route" className="btn-ghost flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-bold dark:border-white/15">
                          <RouteIcon className="h-3.5 w-3.5 text-primary" />
                          {tr('Route', 'रुट')}
                        </Link>
                        <Link to="/driver/seats" className="btn-ghost flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-bold dark:border-white/15">
                          <Armchair className="h-3.5 w-3.5 text-secondary" />
                          {tr('Seats', 'सिट')}
                        </Link>
                        <Link to="/driver/passengers" className="btn-ghost flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-bold dark:border-white/15">
                          <UsersRound className="h-3.5 w-3.5 text-success" />
                          {tr('Load', 'यात्रु')}
                        </Link>
                      </div>
                    </>
                  )}
                  {trip.status === 'completed' && (
                    <div className="flex items-center justify-center gap-2 rounded-xl bg-success/10 py-2.5 text-xs font-bold text-green-700 dark:text-green-400">
                      <CheckCircle2 className="h-4 w-4" />
                      {tr('Trip completed', 'यो यात्रा पूरा भइसकेको छ')}
                    </div>
                  )}
                </div>
              </Card>

              {/* Stops timeline */}
              <Card title={tr('Stops timeline', 'स्टप तालिका')}>
                <ol className="space-y-3">
                  {stops.map((s, idx) => (
                    <li key={s.id} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[11px] font-extrabold text-primary">
                          {idx + 1}
                        </span>
                        {idx < stops.length - 1 && <span className="mt-1 h-5 w-0.5 bg-slate-200 dark:bg-white/10" />}
                      </div>
                      <div className="min-w-0 flex-1 pb-1">
                        <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          {lang === 'ne' ? s.nameNe : s.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{s.city}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
