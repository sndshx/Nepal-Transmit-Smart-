import { cols } from './collections';
import { delay, uid } from './db';
import { addNotification } from './notificationService';
import { logAudit } from './adminService';
import type { Role, Session, User } from '@/types/user';
import type { PendingAuth } from '@/store/authStore';

export const DEMO_OTP = '123456';
const digits = (p: string) => p.replace(/\D/g, '').slice(-10);

export async function sendOtp(_phone: string): Promise<{ sent: true; hint: string }> {
  await delay();
  return { sent: true, hint: `Demo OTP: ${DEMO_OTP}` };
}

/** Validates login eligibility BEFORE sending the OTP. */
export async function requestLogin(phone: string, role: Role): Promise<User> {
  await delay();
  const u = cols.users.all().find((x) => digits(x.phone) === digits(phone) && x.role === role);
  if (!u) throw new Error('No account found for this number and role. Please register first.');
  if (u.status === 'pending') throw new Error('Your account is awaiting admin approval.');
  if (u.status === 'rejected') throw new Error('Your registration was rejected. Contact support.');
  if (u.status === 'blocked') throw new Error('This account has been blocked. Contact support.');
  return u;
}

export async function requestRegister(p: { phone: string; role: Role }): Promise<void> {
  await delay();
  if (cols.users.all().some((x) => digits(x.phone) === digits(p.phone))) throw new Error('This phone number is already registered. Please log in.');
}

export async function requestReset(phone: string): Promise<void> {
  await delay();
  if (!cols.users.all().some((x) => digits(x.phone) === digits(phone))) throw new Error('No account found for this number.');
}

export type AuthResult = { kind: 'session'; session: Session } | { kind: 'pending_approval'; user: User } | { kind: 'reset' };

export async function verifyOtp(pending: PendingAuth, otp: string): Promise<AuthResult> {
  await delay();
  if (otp !== DEMO_OTP) throw new Error('Invalid OTP. Use 123456 for the demo.');
  if (pending.mode === 'reset') return { kind: 'reset' };
  if (pending.mode === 'login') {
    const u = cols.users.all().find((x) => digits(x.phone) === digits(pending.phone) && x.role === pending.role);
    if (!u) throw new Error('Account not found');
    return { kind: 'session', session: { token: `mock.jwt.${u.id}.${Date.now()}`, user: u } };
  }
  const needsApproval = pending.role === 'driver' || pending.role === 'operator';
  const user: User = {
    id: uid(`u-${pending.role[0]}`),
    name: pending.name ?? 'New User',
    phone: pending.phone,
    role: pending.role,
    status: needsApproval ? 'pending' : 'active',
    city: pending.city ?? 'Kathmandu',
    createdAt: new Date().toISOString(),
  };
  cols.users.upsert(user);
  if (user.role === 'passenger') cols.wallets.upsert({ id: user.id, userId: user.id, balance: 0, points: 50, pass: null });
  if (needsApproval) {
    addNotification({ audience: 'admin', title: 'New registration', body: `${user.name} registered as ${user.role} and awaits approval.`, kind: 'verification', link: '/admin/verification' });
    logAudit('System', `New ${user.role} registration: ${user.name}`);
    return { kind: 'pending_approval', user };
  }
  return { kind: 'session', session: { token: `mock.jwt.${user.id}.${Date.now()}`, user } };
}

export async function loginWithGoogle(role: Exclude<Role, 'admin'> = 'passenger'): Promise<Session> {
  await delay(150);
  const existing = cols.users.all().find((x) => x.role === role && x.status === 'active');
  if (existing) {
    return { token: `mock.jwt.google.${existing.id}.${Date.now()}`, user: existing };
  }
  const user: User = {
    id: uid('u-g'),
    name: 'Google User',
    phone: '+9779800000000',
    role: 'passenger',
    status: 'active',
    city: 'Kathmandu',
    createdAt: new Date().toISOString(),
  };
  cols.users.upsert(user);
  cols.wallets.upsert({ id: user.id, userId: user.id, balance: 0, points: 50, pass: null });
  return { token: `mock.jwt.google.${user.id}.${Date.now()}`, user };
}

export async function getProfile(userId: string): Promise<User | undefined> {
  await delay(80);
  return cols.users.get(userId);
}

export async function updateProfile(userId: string, patch: Partial<User>): Promise<User> {
  await delay();
  const u = cols.users.patch(userId, patch);
  if (!u) throw new Error('User not found');
  return u;
}
