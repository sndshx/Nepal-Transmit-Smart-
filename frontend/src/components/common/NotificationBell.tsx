import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cols } from '@/services/collections';
import { useDataVersion } from '@/services/db';
import { markAllRead, markRead } from '@/services/notificationService';
import { timeAgo } from '@/utils/format';
import { useT } from '@/i18n';

/** Role-aware notification dropdown. */
export default function NotificationBell({ allHref }: { allHref?: string }) {
  const { user } = useAuth();
  const { t, tr } = useT();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDataVersion((s) => s.version);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  if (!user) return null;
  const items = cols.notifications.all().filter((n) => (n.userId ? n.userId === user.id : n.audience === 'all' || n.audience === user.role)).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const unread = items.filter((n) => !n.read).length;
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-label={`${t('notifications')} (${unread})`} aria-expanded={open} className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10">
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="card absolute right-0 z-50 mt-2 w-80 max-w-[85vw] overflow-hidden shadow-lift">
          <div className="flex items-center justify-between border-b border-black/5 px-4 py-3 dark:border-white/10">
            <strong className="text-sm">{t('notifications')}</strong>
            <button className="text-xs font-semibold text-secondary dark:text-blue-300" onClick={() => markAllRead(user)}>{tr('Mark all read', 'सबै पढियो')}</button>
          </div>
          <ul className="max-h-80 divide-y divide-black/5 overflow-y-auto dark:divide-white/5">
            {items.length === 0 && <li className="p-6 text-center text-sm text-slate-500">{t('noData')}</li>}
            {items.slice(0, 8).map((n) => (
              <li key={n.id}>
                <button onClick={() => { markRead(n.id); setOpen(false); if (n.link) nav(n.link); }} className="flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-white/5">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-primary'}`} />
                  <span className="min-w-0"><span className="block truncate text-sm font-bold">{n.title}</span><span className="block text-xs text-slate-500 dark:text-slate-400">{n.body}</span><span className="text-[10px] text-slate-400">{timeAgo(n.createdAt)}</span></span>
                </button>
              </li>
            ))}
          </ul>
          {allHref && <Link to={allHref} onClick={() => setOpen(false)} className="block border-t border-black/5 py-2.5 text-center text-sm font-semibold text-primary dark:border-white/10">{tr('View all', 'सबै हेर्नुहोस्')}</Link>}
        </div>
      )}
    </div>
  );
}
