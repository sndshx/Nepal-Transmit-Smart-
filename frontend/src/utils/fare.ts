import { kvs } from '@/services/collections';
import type { Route } from '@/types/route';

export type PassengerType = 'regular' | 'student' | 'senior';

export function isPeak(d = new Date()) {
  const h = d.getHours();
  return (h >= 8 && h < 10) || (h >= 16 && h < 19);
}

export interface FareBreakdownT { base: number; distance: number; peak: number; discount: number; perSeat: number; seats: number; total: number }

/** Fare from the live admin fare policy so policy changes reflect in search & checkout immediately. */
export function calcFare(route: Pick<Route, 'distanceKm' | 'perKm' | 'baseFare'>, opts: { seats?: number; type?: PassengerType; at?: Date; distanceKm?: number } = {}): FareBreakdownT {
  const p = kvs.farePolicy.get();
  const seats = opts.seats ?? 1;
  const km = opts.distanceKm ?? route.distanceKm;
  const base = Math.round((route.baseFare / 15) * p.baseFare);
  const distance = Math.round(km * route.perKm * (p.perKm / 1.8));
  const peak = isPeak(opts.at) ? p.peakSurcharge : 0;
  const gross = base + distance + peak;
  const pct = opts.type === 'student' ? p.studentDiscount : opts.type === 'senior' ? p.seniorDiscount : 0;
  const discount = Math.round((gross * pct) / 100);
  const perSeat = gross - discount;
  return { base, distance, peak, discount, perSeat, seats, total: perSeat * seats };
}
