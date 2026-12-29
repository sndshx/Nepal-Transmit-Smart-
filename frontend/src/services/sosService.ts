import { cols } from './collections';
import { delay, uid } from './db';
import { addNotification } from './notificationService';
import { logAudit } from './adminService';
import { mockSocket } from '@/realtime/mockSocket';
import type { SosAlert } from '@/types/sos';

export async function listSos(f: { status?: SosAlert['status'] } = {}): Promise<SosAlert[]> {
  await delay(100);
  return cols.sos.all().filter((s) => !f.status || s.status === f.status).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

/** Passenger or driver SOS -> admin SOS page + operator alerts via sos:alert. */
export async function triggerSos(p: { userId: string; userName: string; role: 'passenger' | 'driver'; lat: number; lng: number; message: string; vehicleId?: string }): Promise<SosAlert> {
  await delay(300);
  const alert = cols.sos.upsert({ id: uid('sos'), ...p, status: 'active', createdAt: new Date().toISOString() });
  addNotification({ audience: 'admin', title: '🚨 SOS alert', body: `${p.userName}: ${p.message}`, kind: 'sos', link: '/admin/sos' });
  addNotification({ audience: 'operator', title: '🚨 SOS alert', body: `${p.userName}: ${p.message}`, kind: 'sos', link: '/operator/alerts' });
  mockSocket.emit('sos:alert', alert);
  return alert;
}
export async function assignSos(id: string, actor: string): Promise<SosAlert> {
  await delay();
  const s = cols.sos.patch(id, { status: 'assigned', assignedTo: actor });
  if (!s) throw new Error('Alert not found');
  logAudit(actor, `Assigned SOS ${id} to self`);
  addNotification({ userId: s.userId, audience: s.role, title: 'Help is on the way', body: 'An administrator has taken your SOS alert.', kind: 'sos' });
  return s;
}
export async function resolveSos(id: string, actor: string): Promise<SosAlert> {
  await delay();
  const s = cols.sos.patch(id, { status: 'resolved', assignedTo: cols.sos.get(id)?.assignedTo ?? actor });
  if (!s) throw new Error('Alert not found');
  logAudit(actor, `Resolved SOS ${id}`);
  addNotification({ userId: s.userId, audience: s.role, title: 'SOS resolved', body: 'Your alert was marked resolved. Stay safe!', kind: 'sos' });
  return s;
}
