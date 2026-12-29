export type VehicleType = 'microbus' | 'tempo' | 'bus';
export type VehicleStatus = 'active' | 'idle' | 'maintenance';
export interface Vehicle {
  id: string;
  plate: string;
  type: VehicleType;
  capacity: number;
  routeId: string;
  operatorId: string;
  driverId?: string;
  status: VehicleStatus;
  lat: number;
  lng: number;
  heading: number;
  speed: number;
  load: number; // passengers currently on board
  accessible: boolean;
  womenSafe: boolean;
  lastService: string;
  nextService: string;
  insuranceExpiry: string;
  year: number;
}
