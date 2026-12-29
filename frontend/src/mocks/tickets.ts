import type { Ticket } from '@/types/ticket';
import { bookings } from './bookings';
import { users } from './users';

export const tickets: Ticket[] = bookings.map((b) => ({
  id: b.ticketId,
  bookingId: b.id,
  tripId: b.tripId,
  userId: b.userId,
  code: `NTS-${b.id.toUpperCase()}-${(b.tripId + b.id).length * 137}`,
  passenger: users.find((u) => u.id === b.userId)?.name ?? 'Passenger',
  seats: b.seats,
  issuedAt: b.createdAt,
  used: b.status === 'completed',
}));
