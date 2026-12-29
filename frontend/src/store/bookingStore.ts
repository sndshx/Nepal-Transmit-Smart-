import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PassengerType } from '@/utils/fare';
import type { PayMethod } from '@/types/booking';

/** Passenger booking flow draft: search -> route -> book -> checkout. */
interface BookingDraft {
  fromId: string;
  toId: string;
  tripId: string | null;
  seats: number[];
  passengerType: PassengerType;
  filters: { accessible: boolean; elderly: boolean; womenSafe: boolean };
  method: PayMethod;
  set: (p: Partial<Omit<BookingDraft, 'set' | 'reset'>>) => void;
  reset: () => void;
}

const initial = { fromId: '', toId: '', tripId: null, seats: [], passengerType: 'regular' as PassengerType, filters: { accessible: false, elderly: false, womenSafe: false }, method: 'wallet' as PayMethod };

export const useBookingStore = create<BookingDraft>()(
  persist(
    (set) => ({
      ...initial,
      set: (p) => set(p),
      reset: () => set({ tripId: null, seats: [], method: 'wallet' }),
    }),
    { name: 'nts-booking-draft' },
  ),
);
