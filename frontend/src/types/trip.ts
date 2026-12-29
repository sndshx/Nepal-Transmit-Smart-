export type TripStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
export interface Trip {
  id: string;
  routeId: string;
  vehicleId: string;
  driverId: string;
  departure: string; // ISO
  arrival: string; // ISO
  status: TripStatus;
  seatsTotal: number;
  seatsTaken: number[]; // seat numbers occupied
  fare: number;
  delayMin: number;
  crowd: 'low' | 'medium' | 'high';
}
