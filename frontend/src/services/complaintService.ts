import { cols } from './collections';
import { delay, uid } from './db';
import { addNotification } from './notificationService';
import { logAudit } from './adminService';
import type { Complaint, ComplaintStatus } from '@/types/complaint';

export async function listComplaints(f: { userId?: string; status?: ComplaintStatus } = {}): Promise<Complaint[]> {
  await delay();
  return cols.complaints.all().filter((c) => (!f.userId || c.userId === f.userId) && (!f.status || c.status === f.status)).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}
export async function getComplaint(id: string) { await delay(80); return cols.complaints.get(id); }

export async function createComplaint(p: { userId: string; subject: string; body: string; category: Complaint['category'] }): Promise<Complaint> {
  await delay();
  const now = new Date().toISOString();
  const c = cols.complaints.upsert({ id: uid('cp'), ...p, status: 'open', createdAt: now, history: [{ status: 'open', at: now, note: 'Complaint filed' }] });
  addNotification({ audience: 'admin', title: 'New complaint', body: p.subject, kind: 'complaint', link: `/admin/complaints/${c.id}` });
  return c;
}

/** Workflow: open -> in_progress -> resolved. Notifies the passenger and writes the audit log. */
export async function updateComplaintStatus(id: string, status: ComplaintStatus, note: string, actor = 'Admin'): Promise<Complaint> {
  await delay();
  const c = cols.complaints.get(id);
  if (!c) throw new Error('Complaint not found');
  const next = cols.complaints.patch(id, { status, history: [...c.history, { status, at: new Date().toISOString(), note: note || (status === 'resolved' ? 'Marked resolved' : 'Under review') }] })!;
  addNotification({ userId: c.userId, audience: 'passenger', title: `Complaint ${status === 'resolved' ? 'resolved' : 'in progress'}`, body: c.subject, kind: 'complaint', link: '/app/notifications' });
  logAudit(actor, `Complaint ${id} → ${status}`);
  return next;
}
