import { create } from 'zustand';

export type ToastKind = 'success' | 'error' | 'info' | 'warning';
export interface ToastItem { id: number; kind: ToastKind; title: string; body?: string }

interface NotifState {
  toasts: ToastItem[];
  push: (kind: ToastKind, title: string, body?: string) => void;
  dismiss: (id: number) => void;
}
let n = 0;

export const useNotificationStore = create<NotifState>((set, get) => ({
  toasts: [],
  push: (kind, title, body) => {
    const id = ++n;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, kind, title, body }] }));
    setTimeout(() => get().dismiss(id), 4500);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/** Imperative toast helper usable anywhere: toast.success('Saved') */
export const toast = {
  success: (t: string, b?: string) => useNotificationStore.getState().push('success', t, b),
  error: (t: string, b?: string) => useNotificationStore.getState().push('error', t, b),
  info: (t: string, b?: string) => useNotificationStore.getState().push('info', t, b),
  warning: (t: string, b?: string) => useNotificationStore.getState().push('warning', t, b),
};
