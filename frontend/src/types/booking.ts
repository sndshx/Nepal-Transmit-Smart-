export type BookingStatus = 'confirmed' | 'completed' | 'cancelled' | 'flagged';
export type PayMethod = 'wallet' | 'esewa' | 'khalti';
export interface Booking {
  id: string;
  userId: string;
  tripId: string;
  seats: number[];
  fare: number;
  discount: number;
  total: number;
  status: BookingStatus;
  method: PayMethod;
  createdAt: string;
  ticketId: string;
  rating?: number;
  feedback?: string;
  fraudScore?: number;
  fraudReason?: string;
}
