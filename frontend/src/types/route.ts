import type { VehicleType } from './vehicle';
export interface Route {
  id: string;
  name: string;
  nameNe: string;
  stopIds: string[]; // ordered
  distanceKm: number;
  durationMin: number;
  vehicleType: VehicleType;
  baseFare: number;
  perKm: number;
  operatorId: string;
  active: boolean;
  color: string;
  frequencyMin: number;
}
