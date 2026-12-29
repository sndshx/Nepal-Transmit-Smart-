import type { Vehicle } from '@/types/vehicle';

const d = (days: number) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

const base = (v: Partial<Vehicle> & Pick<Vehicle, 'id' | 'plate' | 'type' | 'capacity' | 'routeId' | 'operatorId'>): Vehicle => ({
  driverId: undefined, status: 'active', lat: 27.7, lng: 85.32, heading: 0, speed: 0, load: 0, accessible: false, womenSafe: false,
  lastService: d(-40), nextService: d(50), insuranceExpiry: d(200), year: 2020, ...v,
});

export const vehicles: Vehicle[] = [
  base({ id: 'v-1', plate: 'Ba 2 Kha 4521', type: 'microbus', capacity: 14, routeId: 'rt-1', operatorId: 'u-o1', driverId: 'u-d1', load: 9, womenSafe: true, year: 2021 }),
  base({ id: 'v-2', plate: 'Ba 3 Kha 1187', type: 'microbus', capacity: 14, routeId: 'rt-1', operatorId: 'u-o1', driverId: 'u-d2', load: 12, accessible: true }),
  base({ id: 'v-3', plate: 'Ba 1 Cha 9034', type: 'tempo', capacity: 10, routeId: 'rt-2', operatorId: 'u-o1', driverId: 'u-d2', load: 4, womenSafe: true, year: 2022 }),
  base({ id: 'v-4', plate: 'Ba 5 Cha 2210', type: 'tempo', capacity: 10, routeId: 'rt-2', operatorId: 'u-o1', load: 8, accessible: true, status: 'idle' }),
  base({ id: 'v-5', plate: 'Ba 1 Kha 7765', type: 'bus', capacity: 40, routeId: 'rt-3', operatorId: 'u-o1', driverId: 'u-d3', load: 31, accessible: true, year: 2019 }),
  base({ id: 'v-6', plate: 'Ba 2 Kha 3342', type: 'bus', capacity: 40, routeId: 'rt-3', operatorId: 'u-o1', load: 18, status: 'maintenance', nextService: d(-3) }),
  base({ id: 'v-7', plate: 'Ko 1 Kha 5509', type: 'microbus', capacity: 14, routeId: 'rt-4', operatorId: 'u-o2', driverId: 'u-d4', load: 6, insuranceExpiry: d(12) }),
  base({ id: 'v-8', plate: 'Ko 2 Kha 8821', type: 'microbus', capacity: 14, routeId: 'rt-4', operatorId: 'u-o2', load: 11 }),
  base({ id: 'v-9', plate: 'Ga 1 Cha 4410', type: 'tempo', capacity: 10, routeId: 'rt-5', operatorId: 'u-o2', driverId: 'u-d5', load: 5, womenSafe: true, accessible: true }),
  base({ id: 'v-10', plate: 'Ga 1 Cha 6673', type: 'tempo', capacity: 10, routeId: 'rt-5', operatorId: 'u-o2', load: 9 }),
];
