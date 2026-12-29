import { cols } from './collections';
import { delay } from './db';
import type { AppNotification } from '@/types/notification';
import type { User } from '@/types/user';

let seq = 0;
/** Sync helper used by other services to create a notification. */
export function addNotification(n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>): AppNotification {
  const item: AppNotification = { ...n, id: `n-${Date.now().toString(36)}${seq++}`, createdAt: new Date().toISOString(), read: false };
  return cols.notifications.upsert(item);
}

const visible = (n: AppNotification, u: Pick<User, 'id' | 'role'>) =>
  n.userId ? n.userId === u.id : n.audience === 'all' || n.audience === u.role;

export async function listNotifications(user: Pick<User, 'id' | 'role'>): Promise<AppNotification[]> {
  await delay(120);
  return cols.notifications.all().filter((n) => visible(n, user)).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

/** Synchronous unread count for bell badges. Broadcast items use per-user read ids in prefs. */
export function countUnread(user: Pick<User, 'id' | 'role'>): number {
  return cols.notifications.all().filter((n) => visible(n, user) && !n.read).length;
}

export async function markRead(id: string) { cols.notifications.patch(id, { read: true }); }
export async function markAllRead(user: Pick<User, 'id' | 'role'>) {
  cols.notifications.replace(cols.notifications.all().map((n) => (visible(n, user) ? { ...n, read: true } : n)));
}
export async function removeNotification(id: string) { cols.notifications.remove(id); }
