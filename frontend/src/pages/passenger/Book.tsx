import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CalendarClock } from 'lucide-react';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { getTrip } from '@/services/tripService';
import { cols } from '@/services/collections';
import { useRealtime } from '@/hooks/useRealtime';
import { useBookingStore } from '@/store/bookingStore';
import { calcFare, type PassengerType } from '@/utils/fare';
import { fmtDateTime } from '@/utils/format';
import { toast } from '@/store/notificationStore';
import SeatPicker from '@/components/passenger/SeatPicker';
import FareBreakdown from '@/components/passenger/FareBreakdown';
import QueryView from '@/components/common/QueryView';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';

export default function Book() {
  const { tripId = '' } = useParams();
  const nav = useNavigate();
  const { tr, lang } = useT();
  const draft = useBookingStore();

  const tripQ = useQuery(() => getTrip(tripId), [tripId]);
  const [liveTaken, setLiveTaken] = useState<number[] | null>(null);
  const [seats, setSeats] = useState<number[]>(() => (draft.tripId === tripId ? draft.seats : []));
  const [passengerType, setPassengerType] = useState<PassengerType>(draft.passengerType);

  useEffect(() => {
    if (tripQ.data) setLiveTaken(tripQ.data.seatsTaken);
  }, [tripQ.data]);

  useRealtime('seat:update', (ev) => {
    if (ev.tripId === tripId) {
      setLiveTaken(ev.seatsTaken);
      setSeats((cur) => cur.filter((s) => !ev.seatsTaken.includes(s)));
    }
  });

  const handleContinue = () => {
    if (!seats.length) {
      toast.warning(tr('Select at least one seat', 'कम्तीमा १ सिट छान्नुहोस्'));
      return;
    }
    draft.set({ tripId, seats, passengerType });
    nav('/app/checkout');
  };

  return (
    <QueryView q={tripQ} skeleton={<SkeletonCards count={3} />}>
      {(trip) => {
        if (!trip) {
          return <EmptyState title={tr('Trip not found', 'ट्रिप भेटिएन')} />;
        }
        const route = cols.routes.get(trip.routeId);
        const vehicle = cols.vehicles.get(trip.vehicleId);
        const taken = liveTaken ?? trip.seatsTaken;
        const breakdown = route
          ? calcFare(route, { seats: Math.max(1, seats.length), type: passengerType })
          : null;

        return (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {tr('Book Seats', 'सिट बुक गर्नुहोस्')}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {route ? (lang === 'ne' ? route.nameNe : route.name) : ''}
              </p>
            </div>

            {/* Trip summary */}
            <div className="card flex items-center justify-between gap-3 p-4">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
                  <CalendarClock className="h-3.5 w-3.5" />
                  {fmtDateTime(trip.departure)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {vehicle ? `${vehicle.plate} · ${vehicle.type}` : ''}
                </p>
              </div>
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                {trip.seatsTotal - taken.length} {tr('free', 'खाली')}
              </span>
            </div>

            {/* Seat Picker */}
            <SeatPicker
              capacity={trip.seatsTotal}
              taken={taken}
              selected={seats}
              onChange={setSeats}
              max={6}
            />

            {/* Fare Breakdown */}
            {breakdown && (
              <FareBreakdown
                breakdown={breakdown}
                passengerType={passengerType}
                onPassengerTypeChange={setPassengerType}
              />
            )}

            <Button full size="lg" disabled={!seats.length} onClick={handleContinue}>
              {tr('Continue to Checkout', 'भुक्तानीमा जानुहोस्')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        );
      }}
    </QueryView>
  );
}
