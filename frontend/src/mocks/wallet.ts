import type { Transaction, Wallet } from '@/types/wallet';

const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString();

export const wallets: Wallet[] = [
  { userId: 'u-p1', balance: 850, points: 320, pass: null },
  { userId: 'u-p2', balance: 40, points: 90, pass: null },
  { userId: 'u-p3', balance: 600, points: 150, pass: null },
  { userId: 'u-p5', balance: 220, points: 30, pass: null },
];

export const transactions: Transaction[] = [
  { id: 'tx-1', userId: 'u-p1', type: 'topup', amount: 1000, method: 'eSewa', note: 'Wallet top-up', date: ago(72), status: 'success' },
  { id: 'tx-2', userId: 'u-p1', type: 'payment', amount: -45, method: 'Wallet', note: 'Kalanki – Koteshwor', date: ago(48), status: 'success' },
  { id: 'tx-3', userId: 'u-p1', type: 'reward', amount: 20, method: 'Rewards', note: 'Weekly commuter bonus', date: ago(30), status: 'success' },
  { id: 'tx-4', userId: 'u-p1', type: 'payment', amount: -30, method: 'Wallet', note: 'Ratna Park – Lagankhel', date: ago(20), status: 'success' },
  { id: 'tx-5', userId: 'u-p1', type: 'refund', amount: 30, method: 'Wallet', note: 'Cancelled trip refund', date: ago(10), status: 'success' },
  { id: 'tx-6', userId: 'u-p1', type: 'topup', amount: 500, method: 'Khalti', note: 'Wallet top-up', date: ago(6), status: 'failed' },
  { id: 'tx-7', userId: 'u-p2', type: 'payment', amount: -60, method: 'Khalti', note: 'Balaju – Bhaktapur', date: ago(15), status: 'success' },
];
