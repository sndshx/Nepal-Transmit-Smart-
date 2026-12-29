import { cols } from '@/services/collections';
import { haversineKm } from '@/utils/eta';
import { smartEtaMinutes } from '@/utils/eta';
import type { SosAlert } from '@/types/sos';
import type { Announcement } from '@/types/notification';

export interface SocketEvents {
  'vehicle:location': { vehicleId: string; lat: number; lng: number; heading: number; speed: number; load: number };
  'eta:update': { vehicleId: string; routeId: string; etaMin: number; delayMin: number };
  'seat:update': { tripId: string; seatsTaken: number[] };
  'sos:alert': SosAlert;
  announcement: Announcement;
  'booking:confirmed': { bookingId: string; tripId: string; seats: number[]; userId: string };
}
type Ev = keyof SocketEvents;
type H<E extends Ev> = (p: SocketEvents[E]) => void;

type LatLng = [number, number];

/** Ordered lat/lng polyline of a route through its stops. */
export function routeLine(routeId: string): LatLng[] {
  const r = cols.routes.get(routeId);
  if (!r) return [];
  return r.stopIds.map((id) => cols.stops.get(id)).filter((s): s is NonNullable<typeof s> => !!s).map((s) => [s.lat, s.lng] as LatLng);
}

/** Point on a route polyline at progress 0..1, plus heading in degrees. */
export function positionAt(line: LatLng[], p: number): { lat: number; lng: number; heading: number } {
  if (line.length === 0) return { lat: 27.7172, lng: 85.324, heading: 0 };
  if (line.length === 1) return { lat: line[0][0], lng: line[0][1], heading: 0 };
  const seg: number[] = [];
  let total = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const d = haversineKm({ lat: line[i][0], lng: line[i][1] }, { lat: line[i + 1][0], lng: line[i + 1][1] });
    seg.push(d); total += d;
  }
  let target = Math.max(0, Math.min(1, p)) * total;
  for (let i = 0; i < seg.length; i++) {
    if (target <= seg[i] || i === seg.length - 1) {
      const t = seg[i] === 0 ? 0 : Math.min(1, target / seg[i]);
      const [a, b] = [line[i], line[i + 1]];
      const heading = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      return { lat: a[0] + (b[0] - a[0]) * t, lng: a[1] + (b[1] - a[1]) * t, heading };
    }
    target -= seg[i];
  }
  return { lat: line[0][0], lng: line[0][1], heading: 0 };
}

class MockSocket {
  private handlers: Record<string, Set<(p: never) => void> | undefined> = {};
  private timers: number[] = [];
  private progress = new Map<string, { p: number; dir: 1 | -1 }>();
  private muted = new Set<string>();
  private started = false;

  on<E extends Ev>(event: E, fn: H<E>): () => void {
    const set = (this.handlers[event] ??= new Set()) as unknown as Set<H<E>>;
    set.add(fn);
    return () => { set.delete(fn); };
  }

  emit<E extends Ev>(event: E, payload: SocketEvents[E]) {
    (this.handlers[event] as unknown as Set<H<E>> | undefined)?.forEach((fn) => fn(payload));
  }

  /** Driver "simulated GPS" toggle: muted vehicles stop broadcasting their location. */
  setBroadcast(vehicleId: string, on: boolean) { if (on) this.muted.delete(vehicleId); else this.muted.add(vehicleId); }
  isBroadcasting(vehicleId: string) { return !this.muted.has(vehicleId); }

  private tickLocations = () => {
    for (const v of cols.vehicles.all()) {
      const route = cols.routes.get(v.routeId);
      if (!route) continue;
      const st = this.progress.get(v.id) ?? { p: ((v.id.charCodeAt(v.id.length - 1) * 37) % 100) / 100, dir: 1 as const };
      const moving = v.status === 'active' && this.isBroadcasting(v.id);
      if (moving) {
        const step = 0.13 / Math.max(2, route.distanceKm);
        st.p += st.dir * step;
        if (st.p >= 1) { st.p = 1; st.dir = -1; }
        if (st.p <= 0) { st.p = 0; st.dir = 1; }
      }
      this.progress.set(v.id, st);
      if (!this.isBroadcasting(v.id) && this.started && this.lastSent.has(v.id)) continue;
      const pos = positionAt(routeLine(v.routeId), st.p);
      const speed = moving ? 18 + Math.round(Math.random() * 14) : 0;
      this.lastSent.add(v.id);
      this.emit('vehicle:location', { vehicleId: v.id, lat: pos.lat, lng: pos.lng, heading: st.dir === 1 ? pos.heading : pos.heading + 180, speed, load: v.load });
    }
  };
  private lastSent = new Set<string>();

  private tickEta = () => {
    for (const v of cols.vehicles.all()) {
      const route = cols.routes.get(v.routeId);
      if (!route || v.status !== 'active') continue;
      const st = this.progress.get(v.id);
      if (!st) continue;
      const remaining = st.dir === 1 ? 1 - st.p : st.p;
      const trip = cols.trips.all().find((t) => t.vehicleId === v.id && t.status !== 'completed');
      this.emit('eta:update', { vehicleId: v.id, routeId: v.routeId, etaMin: smartEtaMinutes(route, trip, remaining), delayMin: trip?.delayMin ?? 0 });
    }
  };

  /** Fraction travelled for a vehicle (used by operator trip replay & tracking). */
  getProgress(vehicleId: string) { return this.progress.get(vehicleId)?.p ?? 0; }

  start() {
    if (this.started) return;
    this.started = true;
    this.tickLocations();
    this.tickEta();
    this.timers.push(window.setInterval(this.tickLocations, 2000), window.setInterval(this.tickEta, 6000));
  }
  stop() { this.timers.forEach(clearInterval); this.timers = []; this.started = false; }
}

export const mockSocket = new MockSocket();

