import { collection, kv } from './db';
import { users } from '@/mocks/users';
import { stops } from '@/mocks/stops';
import { routes } from '@/mocks/routes';
import { vehicles } from '@/mocks/vehicles';
import { trips, tripsDayKey } from '@/mocks/trips';
import { bookings } from '@/mocks/bookings';
import { tickets } from '@/mocks/tickets';
import { wallets, transactions } from '@/mocks/wallet';
import { complaints } from '@/mocks/complaints';
import { sosAlerts } from '@/mocks/sos';
import { announcements, notifications } from '@/mocks/announcements';
import { auditLogs, expenses, faresPolicy } from '@/mocks/analytics';

export interface AuditLog { id: string; actor: string; action: string; at: string }
export interface Expense { id: string; date: string; category: string; vehicle: string; amount: number; note: string }
export interface SavedRoute { id: string; userId: string; routeId: string }
export interface Wallet2 { id: string; userId: string; balance: number; points: number; pass?: { type: 'monthly'; validTill: string; routeId?: string } | null }
export interface MaintenanceJob { id: string; vehicleId: string; title: string; status: 'scheduled' | 'in_progress' | 'done'; due: string; cost: number; operatorId: string }
export interface RosterShift { id: string; driverId: string; vehicleId: string; date: string; shift: 'morning' | 'day' | 'evening' }
export interface FareAlarm { id: string }

const today = (d = 0) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);

/** Single place where every persisted table is created. Services use these; stores may read synchronously. */
export const cols = {
  users: collection('users', users),
  stops: collection('stops', stops),
  routes: collection('routes', routes),
  vehicles: collection('vehicles', vehicles),
  trips: collection('trips-' + tripsDayKey, trips),
  bookings: collection('bookings', bookings),
  tickets: collection('tickets', tickets),
  wallets: collection<Wallet2>('wallets', wallets.map((w) => ({ ...w, id: w.userId }))),
  transactions: collection('transactions', transactions),
  complaints: collection('complaints', complaints),
  sos: collection('sos', sosAlerts),
  announcements: collection('announcements', announcements),
  notifications: collection('notifications', notifications),
  audit: collection<AuditLog>('audit', auditLogs),
  expenses: collection<Expense>('expenses', expenses),
  saved: collection<SavedRoute>('saved', [{ id: 'sv-1', userId: 'u-p1', routeId: 'rt-1' }]),
  maintenance: collection<MaintenanceJob>('maintenance', [
    { id: 'mj-1', vehicleId: 'v-6', title: 'Brake pads and clutch replacement', status: 'in_progress', due: today(1), cost: 18500, operatorId: 'u-o1' },
    { id: 'mj-2', vehicleId: 'v-1', title: 'Engine oil and filter service', status: 'scheduled', due: today(9), cost: 4200, operatorId: 'u-o1' },
    { id: 'mj-3', vehicleId: 'v-7', title: 'Insurance renewal', status: 'scheduled', due: today(12), cost: 12000, operatorId: 'u-o2' },
    { id: 'mj-4', vehicleId: 'v-3', title: 'Tyre rotation', status: 'done', due: today(-6), cost: 2500, operatorId: 'u-o1' },
  ]),
  roster: collection<RosterShift>('roster', [
    { id: 'ro-1', driverId: 'u-d1', vehicleId: 'v-1', date: today(0), shift: 'morning' },
    { id: 'ro-2', driverId: 'u-d2', vehicleId: 'v-3', date: today(0), shift: 'day' },
    { id: 'ro-3', driverId: 'u-d3', vehicleId: 'v-5', date: today(1), shift: 'morning' },
    { id: 'ro-4', driverId: 'u-d1', vehicleId: 'v-1', date: today(2), shift: 'evening' },
  ]),
};

export const kvs = {
  farePolicy: kv('farePolicy', faresPolicy),
  permissions: kv<Record<string, Record<string, boolean>>>('permissions', {
    'View live map': { passenger: true, driver: true, operator: true, admin: true },
    'Book tickets': { passenger: true, driver: false, operator: false, admin: true },
    'Manage vehicles': { passenger: false, driver: false, operator: true, admin: true },
    'Manage drivers': { passenger: false, driver: false, operator: true, admin: true },
    'Create schedules': { passenger: false, driver: false, operator: true, admin: true },
    'Update seat load': { passenger: false, driver: true, operator: true, admin: true },
    'Approve registrations': { passenger: false, driver: false, operator: false, admin: true },
    'Edit fare policy': { passenger: false, driver: false, operator: false, admin: true },
    'Resolve SOS': { passenger: false, driver: false, operator: true, admin: true },
    'View audit logs': { passenger: false, driver: false, operator: false, admin: true },
  }),
  /** driver shift state keyed by driver id */
  shifts: kv<Record<string, { active: boolean; since?: string; tripId?: string }>>('shifts', {}),
  /** passenger settings / driver docs etc. keyed by user id */
  prefs: kv<Record<string, Record<string, unknown>>>('prefs', {}),
};
