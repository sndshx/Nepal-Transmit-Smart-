import { cols, kvs } from './collections';
import { delay, uid } from './db';
import { addNotification } from './notificationService';
import { mockSocket } from '@/realtime/mockSocket';
import { ridershipDaily, ridershipMonthly, paymentMix, routeRevenue } from '@/mocks/analytics';
import type { User, UserStatus, Role } from '@/types/user';
import type { Announcement } from '@/types/notification';
import type { Booking } from '@/types/booking';

type Policy = ReturnType<typeof kvs.farePolicy.get>;

export function logAudit(actor: string, action: string) {
  cols.audit.upsert({ id: uid('al'), actor, action, at: new Date().toISOString() });
}
export async function listAudit() { await delay(); return [...cols.audit.all()].sort((a, b) => +new Date(b.at) - +new Date(a.at)); }

/* ----------------------------- Users ----------------------------- */
export async function listUsers(f: { role?: Role; status?: UserStatus } = {}): Promise<User[]> {
  await delay();
  return cols.users.all().filter((u) => (!f.role || u.role === f.role) && (!f.status || u.status === f.status));
}
export async function getUser(id: string): Promise<User | undefined> { await delay(80); return cols.users.get(id); }
export async function setUserStatus(id: string, status: UserStatus, actor: string): Promise<User> {
  await delay();
  const u = cols.users.patch(id, { status });
  if (!u) throw new Error('User not found');
  logAudit(actor, `Set ${u.name} to ${status}`);
  return u;
}
export async function createUser(p: Omit<User, 'id' | 'createdAt'>, actor: string): Promise<User> {
  await delay();
  const u = cols.users.upsert({ ...p, id: uid('u'), createdAt: new Date().toISOString() });
  logAudit(actor, `Created user ${u.name} (${u.role})`);
  return u;
}

/* ------------------------- Verification queue ------------------------- */
export async function listVerifications(): Promise<(User & { kind: string })[]> {
  await delay();
  return cols.users.all().filter((u) => u.status === 'pending').map((u) => ({ ...u, kind: u.role === 'driver' ? `Driver license ${u.licenseNo ?? ''}`.trim() : 'Operator registration (PAN / company docs)' }));
}
export async function approveUser(id: string, actor: string): Promise<void> {
  await delay();
  const u = cols.users.patch(id, { status: 'active' });
  if (!u) throw new Error('User not found');
  addNotification({ userId: id, audience: u.role === 'operator' ? 'operator' : 'driver', title: 'Account approved', body: 'Your account is verified. You can now log in.', kind: 'verification' });
  logAudit(actor, `Approved ${u.role} ${u.name}`);
}
export async function rejectUser(id: string, actor: string, reason = 'Documents unclear'): Promise<void> {
  await delay();
  const u = cols.users.patch(id, { status: 'rejected' });
  if (!u) throw new Error('User not found');
  addNotification({ userId: id, audience: u.role === 'operator' ? 'operator' : 'driver', title: 'Account rejected', body: reason, kind: 'verification' });
  logAudit(actor, `Rejected ${u.role} ${u.name}: ${reason}`);
}

/* ----------------------------- Announcements ----------------------------- */
export async function listAnnouncements(): Promise<Announcement[]> { await delay(); return [...cols.announcements.all()].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)); }
export async function createAnnouncement(p: { title: string; body: string; audience: Announcement['audience'] }, actor: string): Promise<Announcement> {
  await delay();
  const a = cols.announcements.upsert({ id: uid('an'), ...p, createdAt: new Date().toISOString(), author: actor });
  addNotification({ audience: p.audience, title: p.title, body: p.body, kind: 'announcement' });
  mockSocket.emit('announcement', a);
  logAudit(actor, `Published announcement "${p.title}"`);
  return a;
}
export async function deleteAnnouncement(id: string) { await delay(); cols.announcements.remove(id); }

/* ----------------------------- Fare policy ----------------------------- */
export async function getFarePolicy(): Promise<Policy> { await delay(80); return kvs.farePolicy.get(); }
export async function setFarePolicy(p: Policy, actor: string): Promise<Policy> {
  await delay();
  kvs.farePolicy.set(p);
  logAudit(actor, `Updated fare policy (base रू ${p.baseFare}, per-km ${p.perKm})`);
  return p;
}

/* ----------------------------- Permissions ----------------------------- */
export async function getPermissions() { await delay(80); return kvs.permissions.get(); }
export async function setPermission(perm: string, role: string, value: boolean, actor: string) {
  const cur = kvs.permissions.get();
  kvs.permissions.set({ ...cur, [perm]: { ...cur[perm], [role]: value } });
  logAudit(actor, `${value ? 'Granted' : 'Revoked'} "${perm}" for ${role}`);
}

/* ----------------------------- Fraud ----------------------------- */
export async function listFlaggedBookings(): Promise<(Booking & { userName: string })[]> {
  await delay();
  return cols.bookings.all().filter((b) => b.status === 'flagged').map((b) => ({ ...b, userName: cols.users.get(b.userId)?.name ?? 'Unknown' }));
}
export async function resolveFraud(bookingId: string, action: 'block' | 'dismiss', actor: string): Promise<void> {
  await delay();
  const b = cols.bookings.get(bookingId);
  if (!b) throw new Error('Booking not found');
  if (action === 'block') {
    cols.bookings.patch(bookingId, { status: 'cancelled' });
    cols.users.patch(b.userId, { status: 'blocked' });
    const t = cols.trips.get(b.tripId);
    if (t) cols.trips.patch(t.id, { seatsTaken: t.seatsTaken.filter((s) => !b.seats.includes(s)) });
    logAudit(actor, `Blocked user ${cols.users.get(b.userId)?.name} (fraud booking ${bookingId})`);
  } else {
    cols.bookings.patch(bookingId, { status: 'confirmed', fraudScore: undefined, fraudReason: undefined });
    logAudit(actor, `Dismissed fraud flag on ${bookingId}`);
  }
}

/* ----------------------------- Stats ----------------------------- */
export interface AdminStats {
  users: number; passengers: number; drivers: number; operators: number; pendingVerifications: number; vehicles: number; activeVehicles: number;
  bookings: number; revenue: number; openComplaints: number; activeSos: number; flagged: number;
  daily: typeof ridershipDaily; monthly: typeof ridershipMonthly; paymentMix: typeof paymentMix; routeRevenue: typeof routeRevenue;
}
export async function adminStats(): Promise<AdminStats> {
  await delay();
  const us = cols.users.all(); const bs = cols.bookings.all();
  return {
    users: us.length, passengers: us.filter((u) => u.role === 'passenger').length, drivers: us.filter((u) => u.role === 'driver').length, operators: us.filter((u) => u.role === 'operator').length,
    pendingVerifications: us.filter((u) => u.status === 'pending').length, vehicles: cols.vehicles.all().length, activeVehicles: cols.vehicles.all().filter((v) => v.status === 'active').length,
    bookings: bs.length + 12840, revenue: bs.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + b.total, 0) + 1_726_000,
    openComplaints: cols.complaints.all().filter((c) => c.status !== 'resolved').length, activeSos: cols.sos.all().filter((s) => s.status !== 'resolved').length,
    flagged: bs.filter((b) => b.status === 'flagged').length, daily: ridershipDaily, monthly: ridershipMonthly, paymentMix, routeRevenue,
  };
}

export interface OperatorStats { vehicles: number; active: number; maintenance: number; drivers: number; routes: number; tripsToday: number; revenueToday: number; passengersToday: number; expensesMonth: number }
export async function operatorStats(operatorId: string): Promise<OperatorStats> {
  await delay();
  const vs = cols.vehicles.all().filter((v) => v.operatorId === operatorId);
  const rs = cols.routes.all().filter((r) => r.operatorId === operatorId).map((r) => r.id);
  const ts = cols.trips.all().filter((t) => rs.includes(t.routeId) && t.status !== 'cancelled');
  const done = ts.filter((t) => t.status !== 'scheduled');
  return {
    vehicles: vs.length, active: vs.filter((v) => v.status === 'active').length, maintenance: vs.filter((v) => v.status === 'maintenance').length,
    drivers: new Set(vs.map((v) => v.driverId).filter(Boolean)).size, routes: rs.length, tripsToday: ts.length,
    revenueToday: done.reduce((s, t) => s + t.seatsTaken.length * t.fare, 0), passengersToday: done.reduce((s, t) => s + t.seatsTaken.length, 0),
    expensesMonth: cols.expenses.all().reduce((s, e) => s + e.amount, 0),
  };
}
