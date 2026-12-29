import type { Booking } from '@/types/booking';
import { trips } from './trips';

const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString();
const completed = trips.filter((t) => t.status === 'completed');
const pick = (i: number) => completed[i % Math.max(1, completed.length)]?.id ?? 'tr-1';

const mk = (i: number, userId: string, status: Booking['status'], method: Booking['method'], extra: Partial<Booking> = {}): Booking => {
  const fare = 25 + ((i * 7) % 40);
  return { id: `bk-${i}`, userId, tripId: pick(i), seats: [i + 1], fare, discount: 0, total: fare, status, method, createdAt: ago(i * 9 + 2), ticketId: `tk-${i}`, ...extra };
};

export const bookings: Booking[] = [
  mk(1, 'u-p1', 'completed', 'wallet', { rating: 5, feedback: 'Smooth ride, on time.' }),
  mk(2, 'u-p1', 'completed', 'esewa', { rating: 4 }),
  mk(3, 'u-p2', 'completed', 'khalti'),
  mk(4, 'u-p3', 'completed', 'wallet'),
  mk(5, 'u-p5', 'cancelled', 'esewa'),
  mk(6, 'u-p2', 'flagged', 'khalti', { fare: 480, total: 480, seats: [1, 2, 3, 4, 5, 6], fraudScore: 92, fraudReason: '6 seats booked in 40 seconds from a new device' }),
  mk(7, 'u-p4', 'flagged', 'wallet', { fraudScore: 78, fraudReason: 'Repeated refund requests within 24h' }),
  mk(8, 'u-p3', 'completed', 'wallet'),
  mk(9, 'u-p5', 'completed', 'khalti'),
  mk(10, 'u-p1', 'completed', 'wallet'),
];
