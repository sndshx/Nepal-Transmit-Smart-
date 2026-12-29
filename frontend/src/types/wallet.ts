export interface Transaction {
  id: string;
  userId: string;
  type: 'topup' | 'payment' | 'refund' | 'reward';
  amount: number; // positive credit, negative debit
  method: string;
  note: string;
  date: string;
  status: 'success' | 'failed' | 'pending';
}
export interface Wallet {
  userId: string;
  balance: number;
  points: number;
  pass?: { type: 'monthly'; validTill: string; routeId?: string } | null;
}
