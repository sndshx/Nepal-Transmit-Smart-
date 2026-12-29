import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, TriangleAlert, XCircle, X } from 'lucide-react';
import { useNotificationStore, type ToastKind } from '@/store/notificationStore';

const icons: Record<ToastKind, JSX.Element> = {
  success: <CheckCircle2 className="h-5 w-5 text-success" />, error: <XCircle className="h-5 w-5 text-danger" />,
  info: <Info className="h-5 w-5 text-secondary dark:text-blue-300" />, warning: <TriangleAlert className="h-5 w-5 text-warning" />,
};

export default function ToastHost() {
  const { toasts, dismiss } = useNotificationStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[3000] flex flex-col items-center gap-2 px-3" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: -16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} role="status"
            className="card pointer-events-auto flex w-full max-w-sm items-start gap-3 p-3 pr-2 shadow-lift">
            <span className="mt-0.5">{icons[t.kind]}</span>
            <div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-900 dark:text-white">{t.title}</p>{t.body && <p className="text-xs text-slate-500 dark:text-slate-400">{t.body}</p>}</div>
            <button aria-label="Dismiss" onClick={() => dismiss(t.id)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"><X className="h-4 w-4" /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
