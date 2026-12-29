import { useState } from 'react';
import { Armchair, Lock } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Badge from '@/components/common/Badge';
import EmptyState from '@/components/common/EmptyState';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { cols } from '@/services/collections';
import * as tripService from '@/services/tripService';
import { toast } from '@/store/notificationStore';
import { cn, fmtTime } from '@/utils/format';

export default function Seats() {
  const user = useCurrentUser();
  const { tr, lang } = useT();
  const [busy, setBusy] = useState(false);

  const q = useQuery(async () => {
    const trips = await tripService.listTrips({ driverId: user.id });
    const current =
      trips.find((t) => t.status === 'ongoing') ??
      trips.find((t) => t.status === 'scheduled') ??
      trips[0];
    return current ?? null;
  }, [user.id]);

  const toggleSeat = async (tripId: string, seatsTaken: number[], seatNum: number, appBooked: Set<number>) => {
    if (appBooked.has(seatNum)) {
      toast.info(tr('Seat locked', 'सिट लक छ'), tr('Booked via app — cannot be cleared here.', 'एपबाट बुक गरिएको सिट यहाँबाट हटाउन सकिँदैन।'));
      return;
    }
    setBusy(true);
    try {
      const exists = seatsTaken.includes(seatNum);
      const next = exists ? seatsTaken.filter((s) => s !== seatNum) : [...seatsTaken, seatNum].sort((a, b) => a - b);
      await tripService.updateSeats(tripId, next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Seat map', 'सिट नक्सा')}
        subtitle={tr('यात्रु चढ्दा/ओर्लँदा सिट अद्यावधिक गर्नुहोस्', 'यात्रु चढ्दा/ओर्लँदा सिट अद्यावधिक गर्नुहोस्')}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={2} />}>
        {(trip) => {
          if (!trip) {
            return (
              <Card>
                <EmptyState
                  icon={<Armchair className="h-7 w-7" />}
                  title={tr('No active trip', 'कुनै सक्रिय यात्रा छैन')}
                  message={tr('Start or select a trip to manage its seat availability.', 'सिट व्यवस्थापन गर्न यात्रा सुरु वा चयन गर्नुहोस्।')}
                />
              </Card>
            );
          }

          const route = cols.routes.get(trip.routeId);
          const appBooked = new Set<number>(
            cols.bookings
              .all()
              .filter((b) => b.tripId === trip.id && (b.status === 'confirmed' || b.status === 'completed'))
              .flatMap((b) => b.seats),
          );
          const takenSet = new Set(trip.seatsTaken);
          const availableCount = trip.seatsTotal - takenSet.size;
          const allSeats = Array.from({ length: trip.seatsTotal }, (_, i) => i + 1);
          const rows: number[][] = [];
          for (let i = 0; i < allSeats.length; i += 4) {
            rows.push(allSeats.slice(i, i + 4));
          }

          return (
            <div className="space-y-4">
              <Card className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                      {lang === 'ne' ? (route?.nameNe ?? route?.name) : (route?.name ?? trip.routeId)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {fmtTime(trip.departure)} · {trip.seatsTotal} {tr('total seats', 'कुल सिट')}
                    </p>
                  </div>
                  <Badge tone="primary">{availableCount} {tr('free', 'खाली')}</Badge>
                </div>

                {/* Legend */}
                <div className="mt-3 flex flex-wrap gap-3 border-t border-black/5 pt-3 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <span className="h-3.5 w-3.5 rounded border border-slate-300 bg-white dark:border-white/20 dark:bg-navy-700" />
                    {tr('Free', 'खाली')} ({availableCount})
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-3.5 w-3.5 rounded bg-primary" />
                    {tr('Occupied', 'भरिएको')} ({Math.max(0, takenSet.size - appBooked.size)})
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-3.5 w-3.5 rounded bg-secondary" />
                    {tr('App booked', 'एप बुकिङ')} ({appBooked.size})
                  </span>
                </div>
              </Card>

              {/* Bus-like 2+2 seat grid */}
              <Card>
                <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                  <span>{tr('Front / Entrance', 'अगाडि / प्रवेश')}</span>
                  <span>{tr('Driver', 'चालक')}</span>
                </div>

                <div className="space-y-2.5">
                  {rows.map((row, rIdx) => (
                    <div key={rIdx} className="grid grid-cols-5 items-center gap-2">
                      {row.slice(0, 2).map((seat) => {
                        const locked = appBooked.has(seat);
                        const occupied = takenSet.has(seat);
                        return (
                          <button
                            key={seat}
                            type="button"
                            disabled={busy}
                            onClick={() => toggleSeat(trip.id, trip.seatsTaken, seat, appBooked)}
                            aria-label={`${tr('Seat', 'सिट')} ${seat}`}
                            className={cn(
                              'flex h-11 items-center justify-center gap-1 rounded-xl border text-xs font-extrabold transition active:scale-95',
                              locked
                                ? 'cursor-not-allowed border-secondary bg-secondary text-white opacity-90'
                                : occupied
                                  ? 'border-primary bg-primary text-white shadow-soft'
                                  : 'border-slate-300 bg-white text-slate-700 hover:border-primary dark:border-white/20 dark:bg-navy-700 dark:text-slate-100',
                            )}
                          >
                            {locked && <Lock className="h-3 w-3" />}
                            {seat}
                          </button>
                        );
                      })}
                      <div className="text-center text-[10px] font-bold text-slate-300 dark:text-slate-600">|</div>
                      {row.slice(2, 4).map((seat) => {
                        const locked = appBooked.has(seat);
                        const occupied = takenSet.has(seat);
                        return (
                          <button
                            key={seat}
                            type="button"
                            disabled={busy}
                            onClick={() => toggleSeat(trip.id, trip.seatsTaken, seat, appBooked)}
                            aria-label={`${tr('Seat', 'सिट')} ${seat}`}
                            className={cn(
                              'flex h-11 items-center justify-center gap-1 rounded-xl border text-xs font-extrabold transition active:scale-95',
                              locked
                                ? 'cursor-not-allowed border-secondary bg-secondary text-white opacity-90'
                                : occupied
                                  ? 'border-primary bg-primary text-white shadow-soft'
                                  : 'border-slate-300 bg-white text-slate-700 hover:border-primary dark:border-white/20 dark:bg-navy-700 dark:text-slate-100',
                            )}
                          >
                            {locked && <Lock className="h-3 w-3" />}
                            {seat}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
