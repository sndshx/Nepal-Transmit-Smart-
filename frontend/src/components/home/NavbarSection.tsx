import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, Compass, Home, Layers, Mail, Menu, Moon, Route, Sun, X } from 'lucide-react';
import { useT } from '@/i18n';
import { useAuth } from '@/hooks/useAuth';
import { dashboardFor } from '@/store/authStore';
import { useLangStore } from '@/store/langStore';
import { useThemeStore } from '@/store/themeStore';
import { cn } from '@/utils/format';

export default function NavbarSection() {
  const { t, tr, lang } = useT();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const toggleLang = useLangStore((s) => s.toggle);
  const { theme, toggle: toggleTheme } = useThemeStore();
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 140 && y > lastY);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { path: '/features', label: t('features'), short: tr('Features', 'सुविधा'), icon: Layers },
    { path: '/how-it-works', label: t('howItWorks'), short: tr('Guide', 'प्रक्रिया'), icon: Route },
    { path: '/operators', label: tr('For Operators', 'अपरेटरका लागि'), short: tr('Fleet', 'फ्लीट'), icon: Compass },
    { path: '/business', label: tr('Business', 'व्यवसाय'), short: tr('Business', 'व्यवसाय'), icon: Briefcase },
    { path: '/contact', label: t('contact'), short: tr('Contact', 'सम्पर्क'), icon: Mail },
  ];

  const handleNav = (path: string) => {
    setMobileOpen(false);
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-transform duration-300',
          hidden && !mobileOpen ? '-translate-y-full' : 'translate-y-0',
        )}
      >
        <div className="mx-auto max-w-7xl px-2.5 pt-2 sm:px-6 sm:pt-4">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-black/10 bg-white/80 px-3 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.06)] backdrop-blur-2xl dark:border-white/10 dark:bg-navy-900/80 dark:shadow-[0_8px_30px_rgb(0,0,0,0.35)] sm:gap-3 sm:rounded-full sm:px-5 sm:py-2.5">
            {/* Logo */}
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="group flex items-center gap-2 text-left sm:gap-2.5"
              aria-label="Nepal Transit Smart"
            >
              <img
                src="/logo.png"
                alt="Nepal Transit Smart"
                className="h-8 w-8 rounded-full object-contain shadow-sm transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10"
              />
              <span className="text-xs font-extrabold tracking-tight text-secondary dark:text-white sm:text-base">
                Nepal Transit <span className="text-primary dark:text-accent">Smart</span>
              </span>
            </button>

            {/* Desktop Links */}
            <nav aria-label="Primary" className="hidden items-center gap-1 rounded-full bg-black/[0.03] p-1 dark:bg-white/[0.04] lg:flex">
              {links.map((l) => {
                const active = pathname === l.path;
                return (
                  <button
                    key={l.path}
                    type="button"
                    onClick={() => handleNav(l.path)}
                    className={cn(
                      'rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide transition-all',
                      active
                        ? 'bg-white text-primary shadow-sm dark:bg-navy-700 dark:text-accent'
                        : 'text-slate-600 hover:text-secondary dark:text-slate-300 dark:hover:text-white',
                    )}
                  >
                    {l.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[32px] rounded-full border border-black/10 bg-white/70 px-2 py-0.5 text-[11px] font-bold text-secondary transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200 sm:min-h-[36px] sm:px-2.5 sm:py-1 sm:text-xs"
                aria-label="Toggle language"
              >
                {lang === 'en' ? 'नेपाली' : 'EN'}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white/70 text-secondary transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-accent sm:h-9 sm:w-9"
                aria-label="Toggle dark mode"
              >
                {theme === 'dark' ? <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
              </button>
              {user ? (
                <button
                  type="button"
                  onClick={() => handleNav(dashboardFor(user.role))}
                  className="hidden rounded-full bg-gradient-to-r from-primary to-primary-600 px-4 py-2 text-xs font-extrabold text-white shadow-[0_6px_20px_-6px_rgba(220,20,60,0.55)] transition hover:scale-[1.03] sm:inline-flex"
                >
                  {t('dashboard')}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleNav('/login')}
                    className="hidden rounded-full px-3.5 py-1.5 text-xs font-bold text-secondary transition hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10 sm:inline-flex"
                  >
                    {t('login')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('/register')}
                    className="hidden rounded-full bg-gradient-to-r from-primary to-primary-600 px-4 py-2 text-xs font-extrabold text-white shadow-[0_6px_20px_-6px_rgba(220,20,60,0.55)] transition hover:scale-[1.03] sm:inline-flex"
                  >
                    {t('getStarted')}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Toggle menu"
                aria-expanded={mobileOpen}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white/70 text-secondary dark:border-white/15 dark:bg-white/10 dark:text-white sm:h-9 sm:w-9 lg:hidden"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Full-screen Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 flex flex-col justify-center bg-paper/95 px-7 backdrop-blur-2xl dark:bg-navy/95 lg:hidden"
            >
              <nav className="space-y-4">
                {[{ path: '/', label: t('home') }, ...links].map((l, idx) => (
                  <motion.button
                    key={l.path}
                    type="button"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => handleNav(l.path)}
                    className={cn(
                      'block w-full py-1 text-left text-2xl font-extrabold',
                      pathname === l.path ? 'text-primary' : 'text-secondary dark:text-white',
                    )}
                  >
                    {l.label}
                  </motion.button>
                ))}
              </nav>
              <div className="mt-8 flex gap-3">
                {user ? (
                  <button
                    type="button"
                    onClick={() => handleNav(dashboardFor(user.role))}
                    className="flex-1 rounded-full bg-primary py-3.5 text-sm font-extrabold text-white shadow-lg"
                  >
                    {t('dashboard')}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNav('/login')}
                      className="flex-1 rounded-full border border-secondary/30 py-3.5 text-sm font-bold text-secondary dark:border-white/20 dark:text-white"
                    >
                      {t('login')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('/register')}
                      className="flex-1 rounded-full bg-primary py-3.5 text-sm font-extrabold text-white shadow-lg"
                    >
                      {t('getStarted')}
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile-First Bottom App Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white/90 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl dark:border-white/15 dark:bg-navy/90 lg:hidden"
      >
        <div className="grid grid-cols-5">
          {[
            { path: '/', label: tr('Home', 'गृह'), icon: Home },
            { path: '/features', label: links[0].short, icon: links[0].icon },
            { path: '/how-it-works', label: links[1].short, icon: links[1].icon },
            { path: '/operators', label: links[2].short, icon: links[2].icon },
            { path: '/contact', label: links[4].short, icon: links[4].icon },
          ].map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-bold transition',
                  active ? 'text-primary dark:text-accent' : 'text-slate-500 dark:text-slate-400',
                )}
              >
                <Icon className={cn('h-4 w-4', active && 'scale-110')} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
