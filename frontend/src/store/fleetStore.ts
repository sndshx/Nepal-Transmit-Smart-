import { create } from 'zustand';
import { useMemo } from 'react';
import { mockSocket } from '@/realtime/mockSocket';
import { cols } from '@/services/collections';
import { useDataVersion } from '@/services/db';
import type { Vehicle } from '@/types/vehicle';

export interface LivePos { lat: number; lng: number; heading: number; speed: number; load: number; etaMin?: number; delayMin?: number; at: number }
interface FleetState {
  live: Record<string, LivePos>;
  init: () => () => void;
}

/** Live vehicle positions fed by mockSocket (vehicle:location & eta:update). */
export const useFleetStore = create<FleetState>((set) => ({
  live: {},
  init: () => {
    mockSocket.start();
    const off1 = mockSocket.on('vehicle:location', (e) =>
      set((s) => ({ live: { ...s.live, [e.vehicleId]: { ...s.live[e.vehicleId], lat: e.lat, lng: e.lng, heading: e.heading, speed: e.speed, load: e.load, at: Date.now() } } })));
    const off2 = mockSocket.on('eta:update', (e) =>
      set((s) => (s.live[e.vehicleId] ? { live: { ...s.live, [e.vehicleId]: { ...s.live[e.vehicleId], etaMin: e.etaMin, delayMin: e.delayMin } } } : s)));
    return () => { off1(); off2(); };
  },
}));

export type LiveVehicle = Vehicle & { etaMin?: number; delayMin?: number; online: boolean };

/** Vehicles merged with their live position. Re-renders on every socket tick and data change. */
export function useLiveVehicles(filter?: (v: Vehicle) => boolean): LiveVehicle[] {
  const live = useFleetStore((s) => s.live);
  const version = useDataVersion((s) => s.version);
  return useMemo(
    () => cols.vehicles.all().filter((v) => (filter ? filter(v) : true)).map((v) => {
      const l = live[v.id];
      return { ...v, lat: l?.lat ?? v.lat, lng: l?.lng ?? v.lng, heading: l?.heading ?? v.heading, speed: l?.speed ?? 0, load: l?.load ?? v.load, etaMin: l?.etaMin, delayMin: l?.delayMin, online: mockSocket.isBroadcasting(v.id) && v.status === 'active' };
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [live, version],
  );
}
