import type { Trip } from '@/types/trip';
import { routes } from './routes';
import { vehicles } from './vehicles';

/** Deterministic pseudo random so a given day always yields the same timetable. */
let seed = 7;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

export const tripsDayKey = new Date().toISOString().slice(0, 10);

/** Full-day timetable (06:00 – 20:30) generated for the current day, so search always has upcoming trips. */
function build(): Trip[] {
  const out: Trip[] = [];
  const startOfDay = new Date(); startOfDay.setHours(6, 0, 0, 0);
  const now = Date.now();
  let n = 1;
  for (const r of routes) {
    const vs = vehicles.filter((v) => v.routeId === r.id && v.status !== 'maintenance');
    if (!vs.length) continue;
    const count = Math.floor((14.5 * 60) / r.frequencyMin);
    for (let i = 0; i < count; i++) {
      const v = vs[i % vs.length];
      const dep = startOfDay.getTime() + i * r.frequencyMin * 60000;
      const arr = dep + r.durationMin * 60000;
      const total = v.capacity;
      const rush = Math.exp(-Math.pow((new Date(dep).getHours() - 9), 2) / 6) + Math.exp(-Math.pow((new Date(dep).getHours() - 17), 2) / 6);
      const takenCount = Math.min(total - 1, Math.floor(total * Math.min(0.9, 0.15 + rush * 0.45 + rnd() * 0.25)));
      const all = Array.from({ length: total }, (_, k) => k + 1).sort(() => rnd() - 0.5);
      const ratio = takenCount / total;
      out.push({
        id: `tr-${n++}`,
        routeId: r.id,
        vehicleId: v.id,
        driverId: v.driverId ?? 'u-d1',
        departure: new Date(dep).toISOString(),
        arrival: new Date(arr).toISOString(),
        status: arr < now ? 'completed' : dep < now ? 'ongoing' : 'scheduled',
        seatsTotal: total,
        seatsTaken: all.slice(0, takenCount).sort((a, b) => a - b),
        fare: Math.round(r.baseFare + r.distanceKm * r.perKm),
        delayMin: rnd() > 0.78 ? Math.floor(rnd() * 12) + 2 : 0,
        crowd: ratio > 0.75 ? 'high' : ratio > 0.4 ? 'medium' : 'low',
      });
    }
  }
  return out;
}

export const trips: Trip[] = build();
