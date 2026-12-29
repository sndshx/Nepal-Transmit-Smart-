export interface SosAlert {
  id: string;
  userId: string;
  userName: string;
  role: 'passenger' | 'driver';
  lat: number;
  lng: number;
  message: string;
  vehicleId?: string;
  status: 'active' | 'assigned' | 'resolved';
  assignedTo?: string;
  createdAt: string;
}
