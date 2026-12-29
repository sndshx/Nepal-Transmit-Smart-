import { cols } from './collections';
import { delay } from './db';
import { searchTrips, type TripOption } from './tripService';
import { trafficLevel } from '@/utils/eta';
import { hourlyDemand } from '@/mocks/analytics';
import type { Route } from '@/types/route';
import type { PassengerType } from '@/utils/fare';

export interface Recommendation { best?: TripOption; cheapest?: TripOption; fastest?: TripOption; message: string; messageNe: string }

/** AI route recommendation: ranks options by Smart Journey Score, cheapest fare and fastest ETA. */
export async function recommend(q: { fromId: string; toId: string; passengerType?: PassengerType; accessible?: boolean; womenSafe?: boolean; elderly?: boolean }): Promise<Recommendation & { options: TripOption[] }> {
  const options = await searchTrips(q);
  if (!options.length) return { options, message: 'No direct vehicle found right now. Try the trip planner for a transfer.', messageNe: 'अहिले सिधा गाडी भेटिएन। ट्रान्सफरको लागि ट्रिप प्लानर हेर्नुहोस्।' };
  const best = [...options].sort((a, b) => b.score.score - a.score.score)[0];
  const cheapest = [...options].sort((a, b) => a.fare - b.fare || a.minutes - b.minutes)[0];
  const fastest = [...options].sort((a, b) => a.minutes - b.minutes)[0];
  return {
    options, best, cheapest, fastest,
    message: `I recommend the ${best.route.name} leaving in ${Math.max(0, best.departsInMin)} min: journey score ${best.score.score}/100, ${best.crowd} crowd, रू ${best.fare}.`,
    messageNe: `${best.route.nameNe} (${Math.max(0, best.departsInMin)} मिनेटमा) सिफारिस गर्छु: स्कोर ${best.score.score}/१००, भाडा रू ${best.fare}।`,
  };
}

export interface TrafficReport { level: ReturnType<typeof trafficLevel>; affected: { route: Route; delayMin: number }[]; banner: string | null }
/** Traffic and delay detection from reported trip delays + time-of-day model. */
export async function trafficReport(): Promise<TrafficReport> {
  await delay(100);
  const level = trafficLevel();
  const delays = new Map<string, number>();
  cols.trips.all().filter((t) => t.status !== 'completed' && t.delayMin > 0).forEach((t) => delays.set(t.routeId, Math.max(delays.get(t.routeId) ?? 0, t.delayMin)));
  const affected = [...delays].map(([id, delayMin]) => ({ route: cols.routes.get(id)!, delayMin })).filter((a) => a.route && a.delayMin >= 5);
  const banner = affected.length ? `Delays detected on ${affected.map((a) => `${a.route.name} (+${a.delayMin} min)`).join(', ')}` : level === 'heavy' ? 'Peak-hour traffic: allow extra time for your journey.' : null;
  return { level, affected, banner };
}

/** Alternative route suggestion: other trips/routes for the same stops, or a 2-leg transfer via a shared stop. */
export async function alternatives(fromId: string, toId: string): Promise<{ type: 'direct' | 'transfer'; text: string; routes: Route[]; viaStop?: string }[]> {
  await delay(150);
  const rs = cols.routes.all().filter((r) => r.active);
  const direct = rs.filter((r) => r.stopIds.includes(fromId) && r.stopIds.includes(toId));
  const out: { type: 'direct' | 'transfer'; text: string; routes: Route[]; viaStop?: string }[] = [];
  if (direct.length > 1) out.push({ type: 'direct', text: `${direct.length} routes serve this trip. Pick the less crowded one.`, routes: direct });
  for (const a of rs.filter((r) => r.stopIds.includes(fromId) && !r.stopIds.includes(toId))) {
    for (const b of rs.filter((r) => r.stopIds.includes(toId) && !r.stopIds.includes(fromId))) {
      const via = a.stopIds.find((s) => b.stopIds.includes(s));
      if (via) out.push({ type: 'transfer', text: `Take ${a.name}, change at ${cols.stops.get(via)?.name}, then ${b.name}.`, routes: [a, b], viaStop: via });
    }
  }
  return out;
}

export async function personalized(userId: string): Promise<{ route: Route; reason: string }[]> {
  await delay(150);
  const counts = new Map<string, number>();
  cols.bookings.all().filter((b) => b.userId === userId).forEach((b) => { const t = cols.trips.get(b.tripId); if (t) counts.set(t.routeId, (counts.get(t.routeId) ?? 0) + 1); });
  const ranked = [...cols.routes.all()].sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0));
  return ranked.slice(0, 3).map((route) => ({ route, reason: counts.get(route.id) ? `You rode this ${counts.get(route.id)}× recently` : 'Popular with commuters near you' }));
}

export interface ChatReply { text: string; textNe: string; links?: { label: string; to: string }[] }

/** Travel assistant: keyword intent matching over mock routes, stops and fares. */
export async function chat(message: string): Promise<ChatReply> {
  await delay(500);
  const m = message.toLowerCase();
  const stopHits = cols.stops.all().filter((s) => m.includes(s.name.toLowerCase().split(' ')[0]) || message.includes(s.nameNe));
  const routeHit = cols.routes.all().find((r) => r.name.toLowerCase().split(/[–-]/).every((p) => m.includes(p.trim().split(' ')[0].toLowerCase())));

  if (/(sos|emergency|help|danger|सहयोग|आपत)/.test(m)) return { text: 'If you are in danger, press the SOS button now. Admin and the operator are alerted with your location.', textNe: 'खतरामा हुनुहुन्छ भने अहिले SOS थिच्नुहोस्। प्रशासक र सञ्चालकले तपाईंको स्थान पाउँछन्।', links: [{ label: 'Open SOS', to: '/app/sos' }] };
  if (/(wallet|balance|top.?up|esewa|khalti|पैसा)/.test(m)) return { text: 'You can top up your wallet with eSewa or Khalti and pay for trips instantly.', textNe: 'eSewa वा Khalti बाट वालेट रिचार्ज गरेर तुरुन्तै भुक्तानी गर्न सक्नुहुन्छ।', links: [{ label: 'Open wallet', to: '/app/wallet' }] };
  if (stopHits.length >= 2 || routeHit) {
    const fromId = stopHits[0]?.id ?? routeHit!.stopIds[0];
    const toId = stopHits[1]?.id ?? routeHit!.stopIds[routeHit!.stopIds.length - 1];
    const r = cols.routes.all().find((x) => x.stopIds.includes(fromId) && x.stopIds.includes(toId));
    if (r) {
      const fare = Math.round(r.baseFare + r.distanceKm * r.perKm);
      return { text: `${r.name}: about ${r.durationMin} min, fare ≈ रू ${fare}, a vehicle every ${r.frequencyMin} min. Want to book?`, textNe: `${r.nameNe}: करिब ${r.durationMin} मिनेट, भाडा ≈ रू ${fare}, हरेक ${r.frequencyMin} मिनेटमा गाडी। बुक गर्ने?`, links: [{ label: `View ${r.name}`, to: `/app/route/${r.id}` }] };
    }
    return { text: 'I could not find a direct route. Try the trip planner for a transfer.', textNe: 'सिधा रुट भेटिएन। ट्रान्सफरका लागि ट्रिप प्लानर प्रयोग गर्नुहोस्।', links: [{ label: 'Trip planner', to: '/app/trip-planner' }] };
  }
  if (/(fare|price|cost|कति|भाडा)/.test(m)) return { text: 'Fares follow distance: base रू 15 plus about रू 1.8 per km. Students get 25% off, seniors 30%.', textNe: 'भाडा दूरीमा आधारित: आधार रू १५ र प्रति कि.मि. करिब रू १.८। विद्यार्थीलाई २५%, ज्येष्ठ नागरिकलाई ३०% छुट।', links: [{ label: 'Fare estimator', to: '/app/fares' }] };
  if (/(late|delay|traffic|jam|ढिला)/.test(m)) { const r = await trafficReport(); return { text: r.banner ?? 'Traffic looks light right now. No major delays detected.', textNe: r.banner ?? 'अहिले ट्राफिक कम छ। ठूलो ढिलाइ छैन।', links: [{ label: 'Search routes', to: '/app/search' }] }; }
  if (/(cheap|सस्तो)/.test(m)) { const r = [...cols.routes.all()].sort((a, b) => a.baseFare + a.distanceKm * a.perKm - (b.baseFare + b.distanceKm * b.perKm))[0]; return { text: `The cheapest route right now is ${r.name}.`, textNe: `अहिलेको सबैभन्दा सस्तो रुट ${r.nameNe} हो।`, links: [{ label: 'View route', to: `/app/route/${r.id}` }] }; }
  if (/(hi|hello|namaste|नमस्ते)/.test(m)) return { text: 'Namaste! 🙏 Ask me for a route like "Kalanki to Koteshwor", fares, delays or your wallet.', textNe: 'नमस्ते! 🙏 "कलंकी देखि कोटेश्वर" जस्तो रुट, भाडा, ढिलाइ वा वालेटबारे सोध्नुहोस्।' };
  return { text: 'I can help with routes, fares, delays, wallet and SOS. Try "Ratna Park to Lagankhel".', textNe: 'म रुट, भाडा, ढिलाइ, वालेट र SOS मा सहयोग गर्न सक्छु। "रत्नपार्क देखि लगनखेल" सोध्नुहोस्।' };
}

/* --------------------------- Operator AI insights --------------------------- */
export async function demandPrediction(): Promise<typeof hourlyDemand> { await delay(200); return hourlyDemand; }

export interface Insight { id: string; routeId: string; title: string; detail: string; impact: string; suggestion: { departureHour: number; vehicleType: string } }
export async function optimisationInsights(operatorId?: string): Promise<Insight[]> {
  await delay(300);
  return cols.routes.all().filter((r) => !operatorId || r.operatorId === operatorId).flatMap((r, i): Insight[] => [
    { id: `in-${r.id}-a`, routeId: r.id, title: `Add a ${i % 2 ? '5:00 PM' : '8:30 AM'} departure on ${r.name}`, detail: `Predicted demand exceeds capacity by ${18 + i * 4}% in that window.`, impact: `+रू ${(9 + i * 2) * 1000}/week`, suggestion: { departureHour: i % 2 ? 17 : 8, vehicleType: r.vehicleType } },
    { id: `in-${r.id}-b`, routeId: r.id, title: `Reduce frequency after 7:30 PM on ${r.name}`, detail: 'Average load is below 25% in the late evening.', impact: `Save रू ${(4 + i) * 1000}/week`, suggestion: { departureHour: 19, vehicleType: r.vehicleType } },
  ]);
}

export interface FraudFlag { id: string; kind: string; severity: 'high' | 'medium' | 'low'; detail: string; bookingId?: string }
export async function fraudFlags(): Promise<FraudFlag[]> {
  await delay(200);
  return cols.bookings.all().filter((b) => b.status === 'flagged').map((b) => ({ id: `ff-${b.id}`, bookingId: b.id, kind: 'Anomalous booking', severity: (b.fraudScore ?? 0) > 85 ? 'high' as const : 'medium' as const, detail: b.fraudReason ?? 'Pattern anomaly' }));
}
