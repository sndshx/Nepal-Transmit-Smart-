import { useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Menu, X, LogOut } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { NavItem } from './navConfig';
import ThemeToggle from '@/components/common/ThemeToggle';
import LangToggle from '@/components/common/LangToggle';
import NotificationBell from '@/components/common/NotificationBell';
import DhakaStrip from '@/components/nepal/DhakaStrip';
import { useAuth } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { cn, initials } from '@/utils/format';
import { useOffline } from '@/hooks/useOffline';

interface Props { tabs: NavItem[]; menu: NavItem[]; label: string; labelNe: string; bellHref?: string; floating?: ReactNode }

/** Phone-style frame used by Passenger and Driver areas. Bottom tab bar + slide-in menu with every page. */
export default function PhoneShell({ tabs, menu, label, labelNe, bellHref, floating }: Props) {
  const { tr, lang } = useT();
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const offline = useOffline();
  const isTab = tabs.some((t) => pathname === t.to);
  const groups = Array.from(new Set(menu.map((m) => m.group ?? 'Main')));

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 via-paper to-secondary-50 p-0 dark:from-navy dark:via-navy-800 dark:to-navy sm:p-6">
      <div className="relative flex h-screen w-full max-w-[430px] flex-col overflow-hidden bg-paper shadow-lift dark:bg-navy sm:h-[860px] sm:max-h-[calc(100vh-3rem)] sm:rounded-[2.5rem] sm:border-[10px] sm:border-slate-900 dark:sm:border-slate-700">
        <header className="z-20 flex items-center gap-2 border-b border-black/5 bg-white/90 px-3 py-2.5 backdrop-blur dark:border-white/10 dark:bg-navy-800/90">
          {isTab ? (
            <button aria-label="Menu" onClick={() => setOpen(true)} className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/10"><Menu className="h-5 w-5" /></button>
          ) : (
            <button aria-label="Go back" onClick={() => nav(-1)} className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/10"><ArrowLeft className="h-5 w-5" /></button>
          )}
          <Link to={tabs[0].to} className="flex min-w-0 flex-1 items-center gap-2"><img src="/logo.png" alt="Nepal Transit Smart" className="h-7 w-7 shrink-0 rounded-full object-contain shadow-sm" /><span className="truncate text-sm font-extrabold text-slate-900 dark:text-white">{tr(label, labelNe)}</span></Link>
          <LangToggle /><ThemeToggle /><NotificationBell allHref={bellHref} />
        </header>
        {offline && <div role="alert" className="bg-warning px-3 py-1 text-center text-xs font-bold text-slate-900">{tr('You are offline — showing saved data', 'तपाईं अफलाइन हुनुहुन्छ — सुरक्षित डाटा देखाइँदैछ')}</div>}

        <main id="main" className="relative flex-1 overflow-y-auto overflow-x-hidden px-4 pb-24 pt-4"><Outlet /></main>
        {floating}

        <nav aria-label="Main" className="absolute inset-x-0 bottom-0 z-20 border-t border-black/5 bg-white/95 backdrop-blur dark:border-white/10 dark:bg-navy-800/95">
          <ul className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
            {tabs.map((t) => (
              <li key={t.to}>
                <NavLink to={t.to} className={({ isActive }) => cn('flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold transition', isActive ? 'text-primary' : 'text-slate-500 dark:text-slate-400')}>
                  {({ isActive }) => (<><span className={cn('rounded-full px-4 py-1 transition', isActive && 'bg-primary/10')}><t.icon className="h-5 w-5" /></span>{lang === 'ne' ? t.ne : t.en}</>)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div className="absolute inset-0 z-30 flex" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.aside initial={{ x: -320 }} animate={{ x: 0 }} exit={{ x: -320 }} transition={{ type: 'tween', duration: 0.25 }} className="flex h-full w-[82%] flex-col bg-white dark:bg-navy-800" aria-label="Menu">
                <div className="bg-gradient-to-br from-primary to-secondary p-4 pb-5 text-white">
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-lg font-extrabold">{initials(user?.name ?? 'U')}</div>
                    <button aria-label="Close menu" onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-white/20"><X className="h-5 w-5" /></button>
                  </div>
                  <p className="mt-3 text-base font-extrabold">{lang === 'ne' ? (user?.nameNe ?? user?.name) : user?.name}</p>
                  <p className="text-xs opacity-80">{user?.phone}</p>
                </div>
                <DhakaStrip height={8} />
                <div className="flex-1 space-y-4 overflow-y-auto p-3">
                  {groups.map((g) => (
                    <div key={g}>
                      {g !== 'Main' && <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">{g}</p>}
                      {menu.filter((m) => (m.group ?? 'Main') === g).map((m) => (
                        <NavLink key={m.to} to={m.to} onClick={() => setOpen(false)} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold', isActive ? 'bg-primary/10 text-primary' : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10')}>
                          <m.icon className="h-4 w-4" />{lang === 'ne' ? m.ne : m.en}
                        </NavLink>
                      ))}
                    </div>
                  ))}
                </div>
                <button onClick={() => { logout(); nav('/login'); }} className="m-3 flex items-center justify-center gap-2 rounded-xl border border-danger/30 py-2.5 text-sm font-bold text-danger hover:bg-danger/10"><LogOut className="h-4 w-4" />{tr('Log out', 'लगआउट')}</button>
              </motion.aside>
              <button aria-label="Close menu overlay" className="flex-1 bg-black/50" onClick={() => setOpen(false)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
