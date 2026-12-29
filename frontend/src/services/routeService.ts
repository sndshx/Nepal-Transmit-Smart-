import { cols } from './collections';
import { delay, uid } from './db';
import type { Route } from '@/types/route';
import type { Stop } from '@/types/stop';
import { haversineKm } from '@/utils/eta';

export async function listRoutes(f: { operatorId?: string; activeOnly?: boolean } = {}): Promise<Route[]> {
  await delay();
  return cols.routes.all().filter((r) => (!f.operatorId || r.operatorId === f.operatorId) && (!f.activeOnly || r.active));
}
export async function getRoute(id: string): Promise<Route | undefined> { await delay(100); return cols.routes.get(id); }
export async function createRoute(r: Omit<Route, 'id'>): Promise<Route> { await delay(); return cols.routes.upsert({ ...r, id: uid('rt') }); }
export async function updateRoute(id: string, p: Partial<Route>): Promise<Route> {
  await delay();
  const r = cols.routes.patch(id, p);
  if (!r) throw new Error('Route not found');
  return r;
}
export async function deleteRoute(id: string): Promise<void> { await delay(); cols.routes.remove(id); }

export async function listStops(): Promise<Stop[]> { await delay(100); return cols.stops.all(); }
export async function getStop(id: string): Promise<Stop | undefined> { await delay(60); return cols.stops.get(id); }

export async function nearbyStops(lat: number, lng: number, limit = 6): Promise<(Stop & { distanceKm: number; routes: Route[] })[]> {
  await delay();
  return cols.stops.all()
    .map((s) => ({ ...s, distanceKm: haversineKm({ lat, lng }, s), routes: cols.routes.all().filter((r) => r.stopIds.includes(s.id)) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export async function listSavedRoutes(userId: string): Promise<Route[]> {
  await delay();
  const ids = cols.saved.all().filter((s) => s.userId === userId).map((s) => s.routeId);
  return cols.routes.all().filter((r) => ids.includes(r.id));
}
export function isSaved(userId: string, routeId: string) { return cols.saved.all().some((s) => s.userId === userId && s.routeId === routeId); }
export async function toggleSaved(userId: string, routeId: string): Promise<boolean> {
  const ex = cols.saved.all().find((s) => s.userId === userId && s.routeId === routeId);
  if (ex) { cols.saved.remove(ex.id); return false; }
  cols.saved.upsert({ id: uid('sv'), userId, routeId });
  return true;
}
