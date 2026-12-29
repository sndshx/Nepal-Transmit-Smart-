import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { adminNav, operatorNav } from './navConfig';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ThemeToggle from '@/components/common/ThemeToggle';
import LangToggle from '@/components/common/LangToggle';
import NotificationBell from '@/components/common/NotificationBell';
import DhakaStrip from '@/components/nepal/DhakaStrip';
import { useAuth } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { cn, initials } from '@/utils/format';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { tr, lang } = useT();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const items = user?.role === 'admin' ? adminNav : operatorNav;
  const groups = Array.from(new Set(items.map((i) => i.group)));
  const title = user?.role === 'admin' ? tr('Admin Console', 'प्रशासक कन्सोल') : tr('Operator Portal', 'सञ्चालक पोर्टल');

  const sidebar = (
    <div className="flex h-full flex-col bg-white dark:bg-navy-800">
      <div className="flex items-center gap-3 px-4 py-4">
        <img src="/logo.png" alt="Nepal Transit Smart" className="h-9 w-9 shrink-0 rounded-full object-contain shadow-sm" />
        <div className="min-w-0"><p className="truncate text-sm font-extrabold leading-tight text-slate-900 dark:text-white">Nepal Transit Smart</p><p className="text-[11px] font-semibold text-primary">{title}</p></div>
      </div>
      <DhakaStrip height={6} />
      <nav aria-label="Sidebar" className="flex-1 space-y-4 overflow-y-auto p-3">
        {groups.map((g) => (
          <div key={g}>
            <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">{g}</p>
            {items.filter((i) => i.group === g).map((i) => (
              <NavLink key={i.to} to={i.to} onClick={() => setOpen(false)} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition', isActive ? 'bg-primary text-white shadow-soft' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10')}>
                <i.icon className="h-4 w-4 shrink-0" />{lang === 'ne' ? i.ne : i.en}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-black/5 p-3 dark:border-white/10">
        <div className="mb-2 flex items-center gap-3 px-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-xs font-extrabold text-white">{initials(user?.name ?? 'U')}</span>
          <div className="min-w-0"><p className="truncate text-sm font-bold">{user?.name}</p><p className="truncate text-xs capitalize text-slate-500">{user?.role}</p></div>
        </div>
        <button onClick={() => { logout(); nav('/login'); }} className="flex w-full items-center justify-center gap-2 rounded-xl border border-danger/30 py-2 text-sm font-bold text-danger hover:bg-danger/10"><LogOut className="h-4 w-4" />{tr('Log out', 'लगआउट')}</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper dark:bg-navy">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-black/5 dark:border-white/10 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-72 max-w-[85vw] shadow-lift">{sidebar}</div>
          <button aria-label="Close menu" className="flex-1 bg-black/50" onClick={() => setOpen(false)}><X className="m-3 h-6 w-6 text-white" /></button>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-black/5 bg-white/85 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-navy-800/85">
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/10 lg:hidden"><Menu className="h-5 w-5" /></button>
          <div className="min-w-0 flex-1"><Breadcrumbs /></div>
          <LangToggle /><ThemeToggle /><NotificationBell />
        </header>
        <main id="main" className="mx-auto max-w-7xl p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
