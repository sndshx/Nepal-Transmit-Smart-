import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, Mail, Phone, MapPin } from 'lucide-react';
import { useEffect } from 'react';
import PrayerFlags from '@/components/nepal/PrayerFlags';
import DhakaStrip from '@/components/nepal/DhakaStrip';
import ThemeToggle from '@/components/common/ThemeToggle';
import LangToggle from '@/components/common/LangToggle';
import Button from '@/components/common/Button';
import { useT } from '@/i18n';
import { useAuth } from '@/hooks/useAuth';
import { dashboardFor } from '@/store/authStore';
import { formatBs } from '@/utils/bsDate';
import { cn } from '@/utils/format';

export default function PublicLayout() {
  const { t, tr, lang } = useT();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }); }, [pathname]);
  const links = [
    { to: '/', label: t('home') }, { to: '/features', label: t('features') }, { to: '/how-it-works', label: t('howItWorks') },
    { to: '/about', label: t('about') }, { to: '/contact', label: t('contact') },
  ];
  const now = new Date();
  const adStr = now.toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md dark:bg-navy/85">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Nepal Transit Smart home">
            <img src="/logo.png" alt="Nepal Transit Smart" className="h-9 w-9 rounded-full object-contain shadow-sm" />
            <span className="leading-tight"><span className="block text-base font-extrabold text-slate-900 dark:text-white">Nepal Transit <span className="text-primary">Smart</span></span><span className="hidden text-[10px] font-semibold text-slate-500 sm:block">{t('tagline')}</span></span>
          </Link>
          <nav aria-label="Primary" className="ml-auto hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end className={({ isActive }) => cn('rounded-xl px-3 py-2 text-sm font-semibold transition', isActive ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10')}>{l.label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <LangToggle /><ThemeToggle />
            {user ? (
              <Link to={dashboardFor(user.role)}><Button size="sm">{t('dashboard')}</Button></Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:block"><Button size="sm" variant="outline">{t('login')}</Button></Link>
                <Link to="/register"><Button size="sm">{t('getStarted')}</Button></Link>
              </>
            )}
            <button aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/10 lg:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
        </div>
        {open && (
          <nav aria-label="Mobile" className="border-t border-black/5 px-4 pb-3 dark:border-white/10 lg:hidden">
            {[...links, ...(user ? [] : [{ to: '/login', label: t('login') }])].map((l) => (
              <NavLink key={l.to} to={l.to} end className={({ isActive }) => cn('block rounded-xl px-3 py-2.5 text-sm font-semibold', isActive ? 'bg-primary/10 text-primary' : 'text-slate-700 dark:text-slate-200')}>{l.label}</NavLink>
            ))}
          </nav>
        )}
        <PrayerFlags />
      </header>

      <main id="main" className="flex-1"><Outlet /></main>

      {pathname === '/about' && (
        <footer className="mt-16 bg-navy text-slate-300">
          <DhakaStrip height={12} />
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5"><img src="/logo.png" alt="Nepal Transit Smart" className="h-10 w-10 rounded-full object-contain shadow-sm" /><span className="text-lg font-extrabold text-white">Nepal Transit Smart</span></div>
              <p className="mt-3 text-sm">{t('tagline')}.</p>
              <p className="mt-1 text-sm font-semibold text-accent">{t('greeting')} 🙏</p>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">{tr('Explore', 'अन्वेषण')}</h4>
              <ul className="space-y-2 text-sm">{links.map((l) => <li key={l.to}><Link className="hover:text-white" to={l.to}>{l.label}</Link></li>)}</ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">{tr('Legal', 'कानुनी')}</h4>
              <ul className="space-y-2 text-sm"><li><Link className="hover:text-white" to="/privacy">{t('privacy')}</Link></li><li><Link className="hover:text-white" to="/terms">{t('terms')}</Link></li><li><Link className="hover:text-white" to="/forgot-password">{tr('Forgot password', 'पासवर्ड बिर्सनुभयो')}</Link></li></ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">{t('contact')} · सम्पर्क</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-accent" /> Putalisadak, Kathmandu</li>
                <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-accent" /> +977 9812345678</li>
                <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-accent" /> hello@nepaltransit.np</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 px-4 py-4">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs">
              <span>© {now.getFullYear()} Nepal Transit Smart · Made with ❤️ in Nepal</span>
              <span aria-label="Today's date in AD and Bikram Sambat" className="font-semibold text-white">{adStr} AD · {formatBs(now, lang)}</span>
            </div>
          </div>
          <DhakaStrip height={8} />
        </footer>
      )}
    </div>
  );
}
