import { create } from 'zustand';
import { cols } from '@/services/collections';

/** Lightweight reactive view of the current user's wallet (refreshed after any mutation via data version). */
interface WalletUi { balance: number; points: number; sync: (userId: string) => void }

export const useWalletStore = create<WalletUi>((set) => ({
  balance: 0,
  points: 0,
  sync: (userId) => {
    const w = cols.wallets.get(userId);
    set({ balance: w?.balance ?? 0, points: w?.points ?? 0 });
  },
}));
