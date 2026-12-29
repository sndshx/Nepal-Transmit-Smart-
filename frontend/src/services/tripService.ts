import { cols, kvs } from './collections';
import { delay, uid } from './db';
import { addNotification } from './notificationService';
import { mockSocket } from '@/realtime/mockSocket';
import { calcFare, type PassengerType, type FareBreakdownT } from '@/utils/fare';
import { smartEtaMinutes } from '@/utils/eta';
import { journeyScore, type ScoreResult } from '@/utils/journeyScore';
import type { Trip, TripStatus } from '@/types/trip';
import type { Route } from '@/types/route';
import type { Vehicle } from '@/types/vehicle';
import type { Stop } from '@/types/stop';

export interface TripQuery {
  fromId?: string; toId?: string; routeId?: string; driverId?: string; vehicleId?: string;
  status?: TripStatus; upcomingOnly?: boolean; operatorId?: string;
  accessible?: boolean; womenSafe?: boolean; elderly?: boolean; passengerType?: PassengerType;
}
export interface TripOption {
  trip: Trip; route: Route; vehicle: Vehicle | undefined; fromStop: Stop | undefined; toStop: Stop | undefined;
  fare: number; fareBreakdown: FareBreakdownT; minutes: number; departsInMin: number;
  crowd: Trip['crowd']; delayMin: number; seatsLeft: number; score: ScoreResult;
}

const mins = (iso: string) => Math.round((new Date(iso).getTime() - Date.now()) / 60000);

function toOption(trip: Trip, q: TripQuery): TripOption | null {
  const route = cols.routes.get(trip.routeId);
  if (!route) return null;
  const vehicle = cols.vehicles.get(trip.vehicleId);
  const i = q.fromId ? route.stopIds.indexOf(q.fromId) : 0;
  const j = q.toId ? route.stopIds.indexOf(q.toId) : route.stopIds.length - 1;
  if (i < 0 || j < 0 || i === j) return null;
  const frac = Math.abs(j - i) / Math.max(1, route.stopIds.length - 1);
  const fareBreakdown = calcFare(route, { distanceKm: route.distanceKm * frac, type: q.passengerType });
  const minutes = smartEtaMinutes(route, trip, frac);
  const seatsLeft = trip.seatsTotal - trip.seatsTaken.length;
  return {
    trip, route, vehicle, fromStop: cols.stops.get(route.stopIds[i]), toStop: cols.stops.get(route.stopIds[j]),
    fare: fareBreakdown.perSeat, fareBreakdown, minutes, departsInMin: mins(trip.departure),
    crowd: trip.crowd, delayMin: trip.delayMin, seatsLeft,
    score: journeyScore({ minutes, fare: fareBreakdown.perSeat, crowd: trip.crowd, delayMin: trip.delayMin }),
  };
}

/** Passenger search: direct trips between two stops, filtered by accessibility options. Sort in UI (Best/Cheapest/Fastest). */
export async function searchTrips(q: TripQuery): Promise<TripOption[]> {
  await delay();
  return cols.trips.all()
    .filter((t) => t.status === 'scheduled' && mins(t.departure) >= -2 && t.seatsTaken.length < t.seatsTotal)
    .map((t) => toOption(t, q))
    .filter((o): o is TripOption => !!o)
    .filter((o) => (!q.accessible || o.vehicle?.accessible) && (!q.womenSafe || o.vehicle?.womenSafe) && (!q.elderly || o.crowd !== 'high'))
    .sort((a, b) => a.departsInMin - b.departsInMin);
}

export async function listTrips(f: TripQuery = {}): Promise<Trip[]> {
  await delay();
  return cols.trips.all().filter((t) => {
    if (f.routeId && t.routeId !== f.routeId) return false;
    if (f.driverId && t.driverId !== f.driverId) return false;
    if (f.vehicleId && t.vehicleId !== f.vehicleId) return false;
    if (f.status && t.status !== f.status) return false;
    if (f.upcomingOnly && mins(t.departure) < -5) return false;
    if (f.operatorId && cols.routes.get(t.routeId)?.operatorId !== f.operatorId) return false;
    return true;
  }).sort((a, b) => +new Date(a.departure) - +new Date(b.departure));
}
export async function getTrip(id: string): Promise<Trip | undefined> { await delay(80); return cols.trips.get(id); }
export async function getTripOption(id: string, q: TripQuery = {}): Promise<TripOption | undefined> {
  await delay(80);
  const t = cols.trips.get(id);
  return t ? toOption(t, q) ?? undefined : undefined;
}

/** Operator schedule: vehicle + driver + route + time. New trip immediately appears in passenger search. */
export async function createTrip(p: { routeId: string; vehicleId: string; driverId: string; departure: string }): Promise<Trip> {
  await delay();
  const route = cols.routes.get(p.routeId); const v = cols.vehicles.get(p.vehicleId);
  if (!route || !v) throw new Error('Route or vehicle not found');
  const dep = new Date(p.departure);
  if (cols.trips.all().some((t) => t.vehicleId === p.vehicleId && t.status !== 'cancelled' && Math.abs(+new Date(t.departure) - +dep) < route.durationMin * 60000)) {
    throw new Error('This vehicle already has a trip overlapping that time.');
  }
  return cols.trips.upsert({
    id: uid('tr'), routeId: p.routeId, vehicleId: p.vehicleId, driverId: p.driverId, departure: dep.toISOString(),
    arrival: new Date(+dep + route.durationMin * 60000).toISOString(), status: 'scheduled', seatsTotal: v.capacity, seatsTaken: [],
    fare: Math.round(route.baseFare + route.distanceKm * route.perKm), delayMin: 0, crowd: 'low',
  });
}
export async function updateTrip(id: string, p: Partial<Trip>): Promise<Trip> { await delay(); const t = cols.trips.patch(id, p); if (!t) throw new Error('Trip not found'); return t; }
export async function cancelTrip(id: string): Promise<void> { await delay(); cols.trips.patch(id, { status: 'cancelled' }); }
export async function deleteTrip(id: string): Promise<void> { await delay(); cols.trips.remove(id); }

/** Driver seat update (taken seat numbers) -> seat:update broadcast so passengers see availability. */
export async function updateSeats(tripId: string, seatsTaken: number[]): Promise<Trip> {
  const t = cols.trips.get(tripId);
  if (!t) throw new Error('Trip not found');
  const ratio = seatsTaken.length / t.seatsTotal;
  const next = cols.trips.patch(tripId, { seatsTaken, crowd: ratio > 0.75 ? 'high' : ratio > 0.4 ? 'medium' : 'low' })!;
  mockSocket.emit('seat:update', { tripId, seatsTaken });
  return next;
}

/* ------------------------- Driver shift & trip lifecycle ------------------------- */
export function getShift(driverId: string) { return kvs.shifts.get()[driverId] ?? { active: false }; }
export async function startShift(driverId: string) { await delay(); kvs.shifts.set({ ...kvs.shifts.get(), [driverId]: { active: true, since: new Date().toISOString() } }); }
export async function endShift(driverId: string) { await delay(); kvs.shifts.set({ ...kvs.shifts.get(), [driverId]: { active: false } }); }

export async function startTrip(tripId: string, driverId: string): Promise<Trip> {
  await delay();
  const t = cols.trips.patch(tripId, { status: 'ongoing' });
  if (!t) throw new Error('Trip not found');
  kvs.shifts.set({ ...kvs.shifts.get(), [driverId]: { ...(kvs.shifts.get()[driverId] ?? { active: true }), active: true, tripId } });
  cols.bookings.all().filter((b) => b.tripId === tripId && b.status === 'confirmed').forEach((b) =>
    addNotification({ userId: b.userId, audience: 'passenger', title: 'Your bus has started', body: 'Track it live and get ready to board.', kind: 'booking', link: `/app/track/${t.vehicleId}` }));
  return t;
}
export async function endTrip(tripId: string, driverId: string): Promise<Trip> {
  await delay();
  const t = cols.trips.patch(tripId, { status: 'completed' });
  if (!t) throw new Error('Trip not found');
  const cur = kvs.shifts.get()[driverId];
  kvs.shifts.set({ ...kvs.shifts.get(), [driverId]: { ...(cur ?? { active: true }), active: cur?.active ?? true, tripId: undefined } });
  cols.bookings.all().filter((b) => b.tripId === tripId && b.status === 'confirmed').forEach((b) => cols.bookings.patch(b.id, { status: 'completed' }));
  return t;
}

export interface Earnings { today: number; week: number; month: number; trips: number; passengers: number; daily: { day: string; amount: number }[]; recent: { tripId: string; routeName: string; amount: number; at: string }[] }
/** Driver earnings: 80% of fares from completed trips plus a deterministic baseline so the demo is never empty. */
export async function driverEarnings(driverId: string): Promise<Earnings> {
  await delay();
  const done = cols.trips.all().filter((t) => t.driverId === driverId && t.status === 'completed');
  const amount = (t: Trip) => Math.round(t.seatsTaken.length * t.fare * 0.8);
  const today = done.reduce((s, t) => s + amount(t), 0);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daily = days.map((d, i) => ({ day: d, amount: [2100, 2600, 2450, 2900, 2750, 1900, 1500][i] }));
  return {
    today, week: today + daily.reduce((s, d) => s + d.amount, 0), month: today + 61200, trips: done.length,
    passengers: done.reduce((s, t) => s + t.seatsTaken.length, 0), daily,
    recent: done.slice(-6).reverse().map((t) => ({ tripId: t.id, routeName: cols.routes.get(t.routeId)?.name ?? '', amount: amount(t), at: t.arrival })),
  };
}
