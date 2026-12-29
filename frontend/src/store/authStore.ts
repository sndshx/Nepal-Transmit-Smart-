import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Role, Session } from '@/types/user';

export interface PendingAuth { phone: string; role: Role; mode: 'login' | 'register' | 'reset'; name?: string; city?: string }

interface AuthState {
  session: Session | null;
  pending: PendingAuth | null;
  setSession: (s: Session | null) => void;
  setPending: (p: PendingAuth | null) => void;
  logout: () => void;
}

export const dashboardFor = (role: Role) =>
  ({ passenger: '/app/home', driver: '/driver/dashboard', operator: '/operator/dashboard', admin: '/admin/dashboard' })[role];

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      pending: null,
      setSession: (session) => {
        if (session) localStorage.setItem('nts-token', session.token); else localStorage.removeItem('nts-token');
        set({ session });
      },
      setPending: (pending) => set({ pending }),
      logout: () => { localStorage.removeItem('nts-token'); set({ session: null, pending: null }); },
    }),
    { name: 'nts-auth', partialize: (s) => ({ session: s.session, pending: s.pending }) },
  ),
);
