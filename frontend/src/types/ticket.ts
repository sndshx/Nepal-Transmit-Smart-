export interface Ticket {
  id: string;
  bookingId: string;
  tripId: string;
  userId: string;
  code: string;
  passenger: string;
  seats: number[];
  issuedAt: string;
  used: boolean;
}
