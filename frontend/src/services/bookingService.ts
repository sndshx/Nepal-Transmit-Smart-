import { cols } from './collections';
import { delay, uid } from './db';
import { addNotification } from './notificationService';
import { mockSocket } from '@/realtime/mockSocket';
import { calcFare, type PassengerType } from '@/utils/fare';
import type { Booking, PayMethod } from '@/types/booking';
import type { Ticket } from '@/types/ticket';
import type { Trip } from '@/types/trip';
import type { Route } from '@/types/route';
import type { Stop } from '@/types/stop';
import type { Vehicle } from '@/types/vehicle';

export interface BookingDetail { booking: Booking; trip?: Trip; route?: Route; vehicle?: Vehicle; ticket?: Ticket; from?: Stop; to?: Stop }

function detail(b: Booking): BookingDetail {
  const trip = cols.trips.get(b.tripId);
  const route = trip ? cols.routes.get(trip.routeId) : undefined;
  return {
    booking: b, trip, route, vehicle: trip ? cols.vehicles.get(trip.vehicleId) : undefined, ticket: cols.tickets.get(b.ticketId),
    from: route ? cols.stops.get(route.stopIds[0]) : undefined, to: route ? cols.stops.get(route.stopIds[route.stopIds.length - 1]) : undefined,
  };
}

export async function listBookings(f: { userId?: string; status?: Booking['status'] } = {}): Promise<BookingDetail[]> {
  await delay();
  return cols.bookings.all().filter((b) => (!f.userId || b.userId === f.userId) && (!f.status || b.status === f.status))
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).map(detail);
}
export async function getBooking(id: string): Promise<BookingDetail | undefined> { await delay(80); const b = cols.bookings.get(id); return b ? detail(b) : undefined; }
/** Look up by ticket id (used by /app/ticket/:id) */
export async function getTicketDetail(ticketId: string): Promise<BookingDetail | undefined> {
  await delay(80);
  const b = cols.bookings.all().find((x) => x.ticketId === ticketId || x.id === ticketId);
  return b ? detail(b) : undefined;
}

export interface CreateBookingInput { userId: string; tripId: string; seats: number[]; method: PayMethod; passengerType?: PassengerType }

/** Throws Error('INSUFFICIENT_BALANCE') when wallet payment lacks funds (UI redirects to /app/wallet). */
export async function createBooking(i: CreateBookingInput): Promise<BookingDetail> {
  await delay(450);
  const trip = cols.trips.get(i.tripId);
  const route = trip && cols.routes.get(trip.routeId);
  if (!trip || !route) throw new Error('Trip not found');
  if (!i.seats.length) throw new Error('Select at least one seat');
  if (i.seats.some((s) => trip.seatsTaken.includes(s))) throw new Error('Some of the selected seats were just taken. Please pick again.');
  const fb = calcFare(route, { seats: i.seats.length, type: i.passengerType });
  const wallet = cols.wallets.get(i.userId);
  if (i.method === 'wallet') {
    if (!wallet || wallet.balance < fb.total) throw new Error('INSUFFICIENT_BALANCE');
    cols.wallets.patch(i.userId, { balance: wallet.balance - fb.total });
  }
  const id = uid('bk'); const ticketId = uid('tk');
  const user = cols.users.get(i.userId);
  const booking: Booking = {
    id, userId: i.userId, tripId: i.tripId, seats: i.seats, fare: fb.perSeat * i.seats.length + fb.discount * i.seats.length, discount: fb.discount * i.seats.length,
    total: fb.total, status: i.seats.length >= 5 ? 'flagged' : 'confirmed', method: i.method, createdAt: new Date().toISOString(), ticketId,
    ...(i.seats.length >= 5 ? { fraudScore: 71, fraudReason: 'Unusually large group booking' } : {}),
  };
  cols.bookings.upsert(booking);
  const ticket: Ticket = { id: ticketId, bookingId: id, tripId: i.tripId, userId: i.userId, code: `NTS-${id.slice(-6).toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`, passenger: user?.name ?? 'Passenger', seats: i.seats, issuedAt: booking.createdAt, used: false };
  cols.tickets.upsert(ticket);
  const seatsTaken = [...trip.seatsTaken, ...i.seats].sort((a, b) => a - b);
  const ratio = seatsTaken.length / trip.seatsTotal;
  cols.trips.patch(trip.id, { seatsTaken, crowd: ratio > 0.75 ? 'high' : ratio > 0.4 ? 'medium' : 'low' });
  cols.transactions.upsert({ id: uid('tx'), userId: i.userId, type: 'payment', amount: -fb.total, method: i.method === 'wallet' ? 'Wallet' : i.method === 'esewa' ? 'eSewa' : 'Khalti', note: route.name, date: booking.createdAt, status: 'success' });
  if (wallet) cols.wallets.patch(i.userId, { points: (cols.wallets.get(i.userId)?.points ?? 0) + Math.floor(fb.total / 10) });
  addNotification({ userId: i.userId, audience: 'passenger', title: 'Booking confirmed', body: `${route.name} · seat ${i.seats.join(', ')}`, kind: 'booking', link: `/app/ticket/${ticketId}` });
  mockSocket.emit('booking:confirmed', { bookingId: id, tripId: i.tripId, seats: i.seats, userId: i.userId });
  mockSocket.emit('seat:update', { tripId: i.tripId, seatsTaken });
  return detail(booking);
}

export async function cancelBooking(id: string): Promise<void> {
  await delay();
  const b = cols.bookings.get(id);
  if (!b || b.status === 'cancelled') throw new Error('Booking cannot be cancelled');
  cols.bookings.patch(id, { status: 'cancelled' });
  const trip = cols.trips.get(b.tripId);
  if (trip) cols.trips.patch(trip.id, { seatsTaken: trip.seatsTaken.filter((s) => !b.seats.includes(s)) });
  const w = cols.wallets.get(b.userId);
  if (w) {
    cols.wallets.patch(b.userId, { balance: w.balance + b.total });
    cols.transactions.upsert({ id: uid('tx'), userId: b.userId, type: 'refund', amount: b.total, method: 'Wallet', note: 'Cancelled booking refund', date: new Date().toISOString(), status: 'success' });
  }
  addNotification({ userId: b.userId, audience: 'passenger', title: 'Booking cancelled', body: `रू ${b.total} refunded to your wallet.`, kind: 'wallet', link: '/app/wallet' });
  if (trip) mockSocket.emit('seat:update', { tripId: trip.id, seatsTaken: cols.trips.get(trip.id)!.seatsTaken });
}

export async function rateBooking(id: string, rating: number, feedback: string): Promise<void> {
  await delay();
  cols.bookings.patch(id, { rating, feedback });
}

export async function listTickets(userId: string): Promise<BookingDetail[]> { return listBookings({ userId }); }
export async function markBoarded(ticketId: string): Promise<void> { await delay(); cols.tickets.patch(ticketId, { used: true }); }
