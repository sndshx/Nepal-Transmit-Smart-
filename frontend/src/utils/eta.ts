import type { Route } from '@/types/route';
import type { Trip } from '@/types/trip';

export type TrafficLevel = 'light' | 'moderate' | 'heavy';

export function trafficLevel(d = new Date()): TrafficLevel {
  const h = d.getHours();
  if ((h >= 8 && h < 10) || (h >= 16 && h < 19)) return 'heavy';
  if ((h >= 7 && h < 8) || (h >= 10 && h < 12) || (h >= 14 && h < 16)) return 'moderate';
  return 'light';
}
const FACTOR: Record<TrafficLevel, number> = { light: 1, moderate: 1.15, heavy: 1.35 };

/** Smart ETA engine: base duration x traffic factor + reported delay. Returns minutes. */
export function smartEtaMinutes(route: Pick<Route, 'durationMin'>, trip?: Pick<Trip, 'delayMin'>, fraction = 1): number {
  return Math.max(1, Math.round(route.durationMin * fraction * FACTOR[trafficLevel()] + (trip?.delayMin ?? 0) * fraction));
}

export const fmtDuration = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`);

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
