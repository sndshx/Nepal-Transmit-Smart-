import { cols } from './collections';
import { delay, uid } from './db';
import { addNotification } from './notificationService';
import type { Transaction } from '@/types/wallet';

export const PASS_PRICE = 1200;
export type Wallet = NonNullable<ReturnType<typeof cols.wallets.get>>;

export function ensureWallet(userId: string): Wallet {
  return cols.wallets.get(userId) ?? cols.wallets.upsert({ id: userId, userId, balance: 0, points: 0, pass: null });
}
export async function getWallet(userId: string): Promise<Wallet> { await delay(100); return ensureWallet(userId); }

export async function listTransactions(userId?: string): Promise<Transaction[]> {
  await delay();
  return cols.transactions.all().filter((t) => !userId || t.userId === userId).sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

/** Mock gateway: amounts above रू 20,000 are declined to demo the failed state. */
export async function topUp(userId: string, amount: number, method: 'eSewa' | 'Khalti' | 'Bank'): Promise<Wallet> {
  await delay(700);
  const w = ensureWallet(userId);
  const base = { id: uid('tx'), userId, type: 'topup' as const, method, note: 'Wallet top-up', date: new Date().toISOString() };
  if (amount <= 0 || amount > 20000) {
    cols.transactions.upsert({ ...base, amount, status: 'failed' });
    throw new Error('Payment declined by gateway. Try an amount up to रू 20,000.');
  }
  cols.transactions.upsert({ ...base, amount, status: 'success' });
  const next = cols.wallets.patch(userId, { balance: w.balance + amount })!;
  addNotification({ userId, audience: 'passenger', title: 'Wallet topped up', body: `रू ${amount} added via ${method}.`, kind: 'wallet', link: '/app/wallet' });
  return next;
}

export async function buyMonthlyPass(userId: string, routeId?: string): Promise<Wallet> {
  await delay(500);
  const w = ensureWallet(userId);
  if (w.balance < PASS_PRICE) throw new Error('INSUFFICIENT_BALANCE');
  cols.transactions.upsert({ id: uid('tx'), userId, type: 'payment', amount: -PASS_PRICE, method: 'Wallet', note: 'Monthly pass', date: new Date().toISOString(), status: 'success' });
  return cols.wallets.patch(userId, { balance: w.balance - PASS_PRICE, pass: { type: 'monthly', validTill: new Date(Date.now() + 30 * 864e5).toISOString(), routeId } })!;
}

/** 10 points = रू 1 wallet credit. */
export async function redeemPoints(userId: string, points: number): Promise<Wallet> {
  await delay(400);
  const w = ensureWallet(userId);
  if (points <= 0 || points > w.points) throw new Error('Not enough reward points');
  cols.transactions.upsert({ id: uid('tx'), userId, type: 'reward', amount: Math.floor(points / 10), method: 'Rewards', note: `Redeemed ${points} points`, date: new Date().toISOString(), status: 'success' });
  return cols.wallets.patch(userId, { points: w.points - points, balance: w.balance + Math.floor(points / 10) })!;
}
