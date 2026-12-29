import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Accessibility, Bell, Globe, HardDrive, Moon, Shield, Sun, Trash2, Wallet as WalletIcon } from 'lucide-react';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import { ConfirmModal } from '@/components/common/Modal';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { kvs } from '@/services/collections';
import { useBookingStore } from '@/store/bookingStore';
import { useLangStore } from '@/store/langStore';
import { useThemeStore } from '@/store/themeStore';
import { toast } from '@/store/notificationStore';
import type { PayMethod } from '@/types/booking';
import { cn } from '@/utils/format';

interface NotifPrefs {
  delays: boolean;
  bookings: boolean;
  promos: boolean;
}

export default function Settings() {
  const user = useCurrentUser();
  const { tr } = useT();
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.set);

  const filters = useBookingStore((s) => s.filters);
  const method = useBookingStore((s) => s.method);
  const setBooking = useBookingStore((s) => s.set);

  const savedPrefs = (kvs.prefs.get()[user.id] ?? {}) as { notif?: NotifPrefs };
  const [notif, setNotif] = useState<NotifPrefs>(
    savedPrefs.notif ?? { delays: true, bookings: true, promos: false },
  );
  const [clearOpen, setClearOpen] = useState(false);

  const savePrefs = (nextNotif: NotifPrefs) => {
    setNotif(nextNotif);
    const all = kvs.prefs.get();
    kvs.prefs.set({ ...all, [user.id]: { ...(all[user.id] ?? {}), notif: nextNotif } });
    toast.success(tr('Preferences saved', 'सेटिङ सुरक्षित गरियो'));
  };

  const toggleFilter = (key: keyof typeof filters) => {
    const next = { ...filters, [key]: !filters[key] };
    setBooking({ filters: next });
    const all = kvs.prefs.get();
    kvs.prefs.set({ ...all, [user.id]: { ...(all[user.id] ?? {}), filters: next } });
  };

  const setDefaultMethod = (m: PayMethod) => {
    setBooking({ method: m });
    const all = kvs.prefs.get();
    kvs.prefs.set({ ...all, [user.id]: { ...(all[user.id] ?? {}), defaultMethod: m } });
    toast.success(tr('Default payment updated', 'भुक्तानी माध्यम अपडेट भयो'));
  };

  const clearLocalData = () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('nts-offline') || k.startsWith('nts-assistant'))
      .forEach((k) => localStorage.removeItem(k));
    setClearOpen(false);
    toast.info(tr('Cached data cleared', 'क्यास डेटा खाली गरियो'));
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{tr('Settings', 'सेटिङहरू')}</h1>
        <p className="subtle mt-0.5 text-xs">{tr('Language, theme, accessibility and privacy', 'भाषा, थिम, पहुँच र गोपनीयता')}</p>
      </div>

      {/* Language & Theme */}
      <Card title={tr('Appearance & Language', 'देखिने तरिका र भाषा')} className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <Globe className="h-4 w-4 text-primary" aria-hidden />
            {tr('Language', 'भाषा')}
          </span>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/10">
            {(['en', 'ne'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={cn(
                  'rounded-lg px-3 py-1 text-xs font-bold transition',
                  lang === l ? 'bg-white text-primary shadow-sm dark:bg-navy-600 dark:text-white' : 'text-slate-500 dark:text-slate-300',
                )}
              >
                {l === 'en' ? 'English' : 'नेपाली'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {theme === 'dark' ? <Moon className="h-4 w-4 text-accent" aria-hidden /> : <Sun className="h-4 w-4 text-accent" aria-hidden />}
            {tr('Theme', 'थिम')}
          </span>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/10">
            {(['light', 'dark'] as const).map((th) => (
              <button
                key={th}
                type="button"
                onClick={() => setTheme(th)}
                className={cn(
                  'rounded-lg px-3 py-1 text-xs font-bold transition',
                  theme === th ? 'bg-white text-primary shadow-sm dark:bg-navy-600 dark:text-white' : 'text-slate-500 dark:text-slate-300',
                )}
              >
                {th === 'light' ? tr('Light', 'उज्यालो') : tr('Dark', 'अँध्यारो')}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Notifications */}
      <Card title={tr('Notification Preferences', 'सूचना प्राथमिकताहरू')} className="space-y-3">
        {[
          { key: 'bookings' as const, label: tr('Booking & ticket updates', 'बुकिङ र टिकट सूचना') },
          { key: 'delays' as const, label: tr('Traffic & delay alerts', 'ट्राफिक र ढिलाइ सूचना') },
          { key: 'promos' as const, label: tr('Pass & reward offers', 'पास र पुरस्कार अफर') },
        ].map((item) => (
          <label key={item.key} className="flex cursor-pointer items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <Bell className="h-4 w-4 text-slate-400" aria-hidden />
              {item.label}
            </span>
            <input
              type="checkbox"
              checked={notif[item.key]}
              onChange={() => savePrefs({ ...notif, [item.key]: !notif[item.key] })}
              className="h-4 w-4 accent-primary"
            />
          </label>
        ))}
      </Card>

      {/* Accessibility defaults */}
      <Card title={tr('Accessibility Defaults', 'पहुँच प्राथमिकताहरू')} className="space-y-3">
        {[
          { key: 'accessible' as const, label: tr('Wheelchair accessible vehicles', 'ह्वीलचेयर पहुँचयोग्य गाडी') },
          { key: 'elderly' as const, label: tr('Elderly-friendly seating', 'ज्येष्ठ नागरिक मैत्री सिट') },
          { key: 'womenSafe' as const, label: tr('Women-safe certified routes', 'महिला-सुरक्षित प्रमाणित रुट') },
        ].map((item) => (
          <label key={item.key} className="flex cursor-pointer items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <Accessibility className="h-4 w-4 text-secondary" aria-hidden />
              {item.label}
            </span>
            <input
              type="checkbox"
              checked={filters[item.key]}
              onChange={() => toggleFilter(item.key)}
              className="h-4 w-4 accent-primary"
            />
          </label>
        ))}
      </Card>

      {/* Default payment method */}
      <Card title={tr('Default Payment Method', 'मुख्य भुक्तानी माध्यम')}>
        <div className="grid grid-cols-3 gap-2">
          {(['wallet', 'esewa', 'khalti'] as PayMethod[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setDefaultMethod(m)}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold uppercase transition',
                method === m
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300',
              )}
            >
              <WalletIcon className="h-3.5 w-3.5" aria-hidden />
              {m}
            </button>
          ))}
        </div>
      </Card>

      {/* Privacy & Links */}
      <Card title={tr('Offline & Privacy', 'अफलाइन र गोपनीयता')} className="space-y-2">
        <Link to="/app/offline" className="flex items-center justify-between rounded-xl p-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/5">
          <span className="flex items-center gap-2"><HardDrive className="h-4 w-4 text-primary" aria-hidden /> {tr('Offline Mode & Downloads', 'अफलाइन मोड र डाउनलोड')}</span>
        </Link>
        <Link to="/privacy" className="flex items-center justify-between rounded-xl p-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/5">
          <span className="flex items-center gap-2"><Shield className="h-4 w-4 text-secondary" aria-hidden /> {tr('Privacy Policy', 'गोपनीयता नीति')}</span>
        </Link>
        <Button full variant="outline" size="sm" onClick={() => setClearOpen(true)}>
          <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden />
          {tr('Clear cached data', 'क्यास डेटा खाली गर्नुहोस्')}
        </Button>
      </Card>

      <ConfirmModal
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        onConfirm={clearLocalData}
        danger
        title={tr('Clear cached data?', 'क्यास डेटा खाली गर्ने?')}
        message={tr('This clears offline snapshots and assistant chat history.', 'यसले अफलाइन स्न्यापसट र सहायक च्याट इतिहास मेटाउनेछ।')}
      />
    </div>
  );
}
