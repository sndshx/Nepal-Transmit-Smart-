import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, KeyRound, Moon, RefreshCw, ShieldAlert, Sun } from 'lucide-react';
import { useT } from '@/i18n';
import { useAuth, useCurrentUser } from '@/hooks/useAuth';
import { updateProfile } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { useLangStore } from '@/store/langStore';
import { useThemeStore } from '@/store/themeStore';
import { toast } from '@/store/notificationStore';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import { ConfirmModal } from '@/components/common/Modal';

const schema = z.object({
  name: z.string().min(2, 'Enter contact name'),
  company: z.string().min(2, 'Enter company name'),
  phone: z.string().min(7, 'Enter phone number'),
  email: z.string().email('Valid email required').or(z.literal('')),
  city: z.string().min(2, 'Enter city'),
});
type FormValues = z.infer<typeof schema>;

export default function OperatorSettings() {
  const { tr } = useT();
  const user = useCurrentUser();
  const { logout } = useAuth();
  const setSession = useAuthStore((s) => s.setSession);
  const session = useAuthStore((s) => s.session);
  const { lang, setLang } = useLangStore();
  const { theme, set: setTheme } = useThemeStore();

  const [prefs, setPrefs] = useState({ sosEmail: true, delayPush: true, maintenanceReminders: true });
  const [apiKeySuffix, setApiKeySuffix] = useState('8f2a');
  const [deactivateOpen, setDeactivateOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user.name,
      company: user.company ?? user.name,
      phone: user.phone,
      email: user.email ?? '',
      city: user.city,
    },
  });

  const onSubmit = async (vals: FormValues) => {
    try {
      const updated = await updateProfile(user.id, {
        name: vals.name,
        company: vals.company,
        phone: vals.phone,
        email: vals.email || undefined,
        city: vals.city,
      });
      if (session) setSession({ ...session, user: updated });
      toast.success(tr('Company profile saved', 'कम्पनी विवरण सुरक्षित गरियो'));
    } catch {
      toast.error(tr('Could not update profile', 'प्रोफाइल अद्यावधिक गर्न सकिएन'));
    }
  };

  const regenerateKey = () => {
    const next = Math.random().toString(16).slice(2, 6);
    setApiKeySuffix(next);
    toast.success(tr('API key regenerated', 'नयाँ API कुञ्जी बनाइयो'));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Operator settings', 'सञ्चालक सेटिङहरू')}
        subtitle={tr('कम्पनी विवरण, सूचना र प्राथमिकताहरू', 'Manage company profile, alerts, appearance and API access')}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={tr('Company profile', 'कम्पनी विवरण')}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <Input label={tr('Company name', 'कम्पनीको नाम')} icon={<Building2 className="h-4 w-4" />} error={errors.company?.message} {...register('company')} />
            <Input label={tr('Contact person', 'सम्पर्क व्यक्ति')} error={errors.name?.message} {...register('name')} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label={tr('Phone', 'फोन')} error={errors.phone?.message} {...register('phone')} />
              <Input label={tr('Email', 'इमेल')} error={errors.email?.message} {...register('email')} />
            </div>
            <Input label={tr('City', 'सहर')} error={errors.city?.message} {...register('city')} />
            <div className="pt-2">
              <Button type="submit" loading={isSubmitting}>{tr('Save profile', 'सुरक्षित गर्नुहोस्')}</Button>
            </div>
          </form>
        </Card>

        <div className="space-y-5">
          <Card title={tr('Notification preferences', 'सूचना प्राथमिकताहरू')}>
            <div className="space-y-3">
              {(
                [
                  ['sosEmail', tr('Instant SOS alerts', 'तत्काल SOS सूचना')],
                  ['delayPush', tr('Trip delay >= 5 min alerts', '५+ मिनेट ढिलाइ सूचना')],
                  ['maintenanceReminders', tr('Service & insurance expiry reminders', 'मर्मत र बीमा म्याद रिमाइन्डर')],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center justify-between rounded-xl border border-black/5 px-3 py-2.5 dark:border-white/10">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</span>
                  <input
                    type="checkbox"
                    checked={prefs[key]}
                    onChange={(e) => {
                      setPrefs((p) => ({ ...p, [key]: e.target.checked }));
                      toast.info(tr('Preference updated', 'प्राथमिकता अद्यावधिक भयो'));
                    }}
                    className="h-4 w-4 accent-primary"
                  />
                </label>
              ))}
            </div>
          </Card>

          <Card title={tr('Language, theme & currency', 'भाषा, थिम र मुद्रा')}>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{tr('Language', 'भाषा')}</span>
                <div className="flex gap-1.5">
                  <Button size="sm" variant={lang === 'en' ? 'primary' : 'outline'} onClick={() => setLang('en')}>English</Button>
                  <Button size="sm" variant={lang === 'ne' ? 'primary' : 'outline'} onClick={() => setLang('ne')}>नेपाली</Button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{tr('Theme', 'थिम')}</span>
                <div className="flex gap-1.5">
                  <Button size="sm" variant={theme === 'light' ? 'primary' : 'outline'} onClick={() => setTheme('light')}>
                    <Sun className="h-3.5 w-3.5" /> {tr('Light', 'उज्यालो')}
                  </Button>
                  <Button size="sm" variant={theme === 'dark' ? 'primary' : 'outline'} onClick={() => setTheme('dark')}>
                    <Moon className="h-3.5 w-3.5" /> {tr('Dark', 'अँध्यारो')}
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/5">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{tr('Default currency', 'मुद्रा')}</span>
                <span className="font-bold text-slate-900 dark:text-white">NPR (रू)</span>
              </div>
            </div>
          </Card>

          <Card title={tr('API access', 'API कुञ्जी')}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 font-mono text-xs text-slate-700 dark:bg-white/5 dark:text-slate-200">
                <KeyRound className="h-4 w-4 text-primary" />
                <span>nts_live_••••••••••••{apiKeySuffix}</span>
              </div>
              <Button size="sm" variant="outline" onClick={regenerateKey}>
                <RefreshCw className="h-3.5 w-3.5" /> {tr('Regenerate', 'पुनः बनाउनुहोस्')}
              </Button>
            </div>
          </Card>

          <Card className="border border-danger/30">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-danger">
                  <ShieldAlert className="h-4 w-4" /> {tr('Danger zone', 'खतरा क्षेत्र')}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {tr('Temporarily deactivate your operator account and sign out.', 'सञ्चालक खाता निष्क्रिय गरी लग आउट गर्नुहोस्।')}
                </p>
              </div>
              <Button variant="danger" size="sm" onClick={() => setDeactivateOpen(true)}>
                {tr('Deactivate', 'निष्क्रिय गर्नुहोस्')}
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmModal
        open={deactivateOpen}
        onClose={() => setDeactivateOpen(false)}
        onConfirm={() => {
          setDeactivateOpen(false);
          toast.info(tr('Account deactivated for this session', 'खाता निष्क्रिय गरियो'));
          logout();
        }}
        danger
        title={tr('Deactivate operator account?', 'सञ्चालक खाता निष्क्रिय गर्ने?')}
        message={tr('You will be signed out immediately. Contact admin to reactivate.', 'तपाईं तुरुन्तै लग आउट हुनुहुनेछ।')}
        confirmLabel={tr('Deactivate', 'निष्क्रिय गर्नुहोस्')}
      />
    </div>
  );
}
