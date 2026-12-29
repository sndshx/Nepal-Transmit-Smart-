import { cols, type MaintenanceJob, type Expense, type RosterShift } from './collections';
import { delay, uid } from './db';
import { addNotification } from './notificationService';
import type { Vehicle } from '@/types/vehicle';
import type { User } from '@/types/user';

export async function listVehicles(f: { operatorId?: string; routeId?: string; driverId?: string } = {}): Promise<Vehicle[]> {
  await delay();
  return cols.vehicles.all().filter((v) => (!f.operatorId || v.operatorId === f.operatorId) && (!f.routeId || v.routeId === f.routeId) && (!f.driverId || v.driverId === f.driverId));
}
export async function getVehicle(id: string): Promise<Vehicle | undefined> { await delay(100); return cols.vehicles.get(id); }
export async function createVehicle(v: Omit<Vehicle, 'id' | 'lat' | 'lng' | 'heading' | 'speed' | 'load'>): Promise<Vehicle> {
  await delay();
  const stop = cols.routes.get(v.routeId)?.stopIds[0];
  const s = stop ? cols.stops.get(stop) : undefined;
  return cols.vehicles.upsert({ ...v, id: uid('v'), lat: s?.lat ?? 27.7, lng: s?.lng ?? 85.32, heading: 0, speed: 0, load: 0 });
}
export async function updateVehicle(id: string, p: Partial<Vehicle>): Promise<Vehicle> {
  await delay();
  const v = cols.vehicles.patch(id, p);
  if (!v) throw new Error('Vehicle not found');
  return v;
}
export async function deleteVehicle(id: string): Promise<void> { await delay(); cols.vehicles.remove(id); }

/** Driver reports passenger load (+/-). Clamped to capacity. */
export async function setLoad(vehicleId: string, load: number): Promise<Vehicle> {
  const v = cols.vehicles.get(vehicleId);
  if (!v) throw new Error('Vehicle not found');
  return cols.vehicles.patch(vehicleId, { load: Math.max(0, Math.min(v.capacity, load)) })!;
}

export async function assignDriver(vehicleId: string, driverId: string | undefined): Promise<void> {
  await delay();
  if (driverId) cols.vehicles.all().filter((v) => v.driverId === driverId && v.id !== vehicleId).forEach((v) => cols.vehicles.patch(v.id, { driverId: undefined }));
  cols.vehicles.patch(vehicleId, { driverId });
  if (driverId) {
    cols.trips.all().filter((t) => t.vehicleId === vehicleId && t.status === 'scheduled').forEach((t) => cols.trips.patch(t.id, { driverId }));
    const v = cols.vehicles.get(vehicleId);
    addNotification({ userId: driverId, audience: 'driver', title: 'Vehicle assigned', body: `You are now assigned to ${v?.plate}.`, kind: 'system', link: '/driver/dashboard' });
  }
}

/* ---------------- Drivers (users with role=driver) ---------------- */
export async function listDrivers(f: { operatorId?: string } = {}): Promise<User[]> {
  await delay();
  const drivers = cols.users.all().filter((u) => u.role === 'driver');
  if (!f.operatorId) return drivers;
  const mine = new Set(cols.vehicles.all().filter((v) => v.operatorId === f.operatorId && v.driverId).map((v) => v.driverId));
  return drivers.filter((d) => mine.has(d.id) || d.company === f.operatorId);
}
export async function getDriver(id: string): Promise<User | undefined> { await delay(100); return cols.users.get(id); }
/** Operator-created drivers need admin approval first (status pending). */
export async function createDriver(d: { name: string; phone: string; city: string; licenseNo: string; operatorId: string }): Promise<User> {
  await delay();
  const u: User = { id: uid('u-d'), name: d.name, phone: d.phone, role: 'driver', status: 'pending', city: d.city, createdAt: new Date().toISOString(), licenseNo: d.licenseNo, company: d.operatorId };
  cols.users.upsert(u);
  addNotification({ audience: 'admin', title: 'Driver awaiting approval', body: `${d.name} was added by an operator.`, kind: 'verification', link: '/admin/verification' });
  return u;
}
export async function updateDriver(id: string, p: Partial<User>): Promise<User> { await delay(); const u = cols.users.patch(id, p); if (!u) throw new Error('Driver not found'); return u; }
export async function deleteDriver(id: string): Promise<void> {
  await delay();
  cols.vehicles.all().filter((v) => v.driverId === id).forEach((v) => cols.vehicles.patch(v.id, { driverId: undefined }));
  cols.users.remove(id);
}

export interface DriverDoc { id: string; name: string; number: string; expiry: string; daysLeft: number }
/** Documents with expiry (deterministic mock per driver). */
export async function driverDocs(driverId: string): Promise<DriverDoc[]> {
  await delay();
  const seed = driverId.charCodeAt(driverId.length - 1);
  const mk = (id: string, name: string, number: string, days: number): DriverDoc => ({ id, name, number, daysLeft: days, expiry: new Date(Date.now() + days * 864e5).toISOString().slice(0, 10) });
  return [
    mk('doc-1', 'Driving license', cols.users.get(driverId)?.licenseNo ?? 'BA-03-0000000', 400 + seed),
    mk('doc-2', 'Blue book (vehicle registration)', 'BB-' + (7000 + seed), 25),
    mk('doc-3', 'Route permit', 'RP-' + (3100 + seed), 9),
    mk('doc-4', 'Vehicle insurance', 'INS-' + (4400 + seed), 160),
    mk('doc-5', 'Pollution check certificate', 'PC-' + (980 + seed), -4),
  ];
}

/* ---------------- Maintenance / expenses / roster ---------------- */
export async function listMaintenance(operatorId?: string): Promise<MaintenanceJob[]> { await delay(); return cols.maintenance.all().filter((m) => !operatorId || m.operatorId === operatorId); }
export async function saveMaintenance(m: Omit<MaintenanceJob, 'id'> & { id?: string }): Promise<MaintenanceJob> {
  await delay();
  const job = cols.maintenance.upsert({ ...m, id: m.id ?? uid('mj') });
  if (job.status === 'in_progress') cols.vehicles.patch(job.vehicleId, { status: 'maintenance' });
  if (job.status === 'done') cols.vehicles.patch(job.vehicleId, { status: 'active', lastService: new Date().toISOString().slice(0, 10) });
  return job;
}
export async function deleteMaintenance(id: string) { await delay(); cols.maintenance.remove(id); }

export async function listExpenses(): Promise<Expense[]> { await delay(); return cols.expenses.all(); }
export async function addExpense(e: Omit<Expense, 'id'>): Promise<Expense> { await delay(); return cols.expenses.upsert({ ...e, id: uid('ex') }); }
export async function deleteExpense(id: string) { await delay(); cols.expenses.remove(id); }

export async function listRoster(): Promise<RosterShift[]> { await delay(); return cols.roster.all(); }
export async function saveShift(s: Omit<RosterShift, 'id'> & { id?: string }): Promise<RosterShift> { await delay(); return cols.roster.upsert({ ...s, id: s.id ?? uid('ro') }); }
export async function deleteShift(id: string) { await delay(); cols.roster.remove(id); }
