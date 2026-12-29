import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, Plug, RotateCcw, Save, Shield, User } from 'lucide-react';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Input from '@/components/common/Input';
import LangToggle from '@/components/common/LangToggle';
import { ConfirmModal } from '@/components/common/Modal';
import PageHeader from '@/components/common/PageHeader';
import Select from '@/components/common/Select';
import ThemeToggle from '@/components/common/ThemeToggle';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { logAudit } from '@/services/adminService';
import { kvs } from '@/services/collections';
import { toast } from '@/store/notificationStore';
import { cn, validNepalPhone } from '@/utils/format';

const schema = z.object({
  platformName: z.string().min(2, 'Platform name required'),
  supportPhone: z.string().refine(validNepalPhone, 'Use +977 98XXXXXXXX format'),
  supportEmail: z.string().email('Valid email required'),
  defaultLang: z.enum(['en', 'ne']),
  currency: z.string().min(1),
  maintenanceMode: z.boolean(),
  otpExpiryMin: z.coerce.number().min(1).max(30),
  sessionTimeoutMin: z.coerce.number().min(5).max(1440),
});

type SettingsForm = z.infer<typeof schema>;

const DEFAULT_SETTINGS: SettingsForm = {
  platformName: 'Nepal Transit Smart',
  supportPhone: '+977 9801234567',
  supportEmail: 'support@nepaltransit.np',
  defaultLang: 'en',
  currency: 'NPR',
  maintenanceMode: false,
  otpExpiryMin: 5,
  sessionTimeoutMin: 60,
};

const INTEGRATIONS = [
  { id: 'esewa', name: 'eSewa Payment Gateway', desc: 'Merchant wallet & QR checkout' },
  { id: 'khalti', name: 'Khalti Digital Wallet', desc: 'Instant fare & pass payments' },
  { id: 'sms', name: 'Sparrow SMS Gateway', desc: 'OTP verification & SOS alerts' },
  { id: 'fcm', name: 'Firebase Cloud Messaging', desc: 'Mobile push notifications' },
];

export default function Settings() {
  const { tr } = useT();
  const user = useCurrentUser();
  const [confirmReset, setConfirmReset] = useState(false);

  const savedPlatform = (kvs.prefs.get().platform as Partial<SettingsForm> | undefined) ?? {};
  const savedIntegrations = (kvs.prefs.get().integrations as Record<string, boolean> | undefined) ?? {
    esewa: true,
    khalti: true,
    sms: true,
    fcm: false,
  };
  const [integrations, setIntegrations] = useState<Record<string, boolean>>(savedIntegrations);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SettingsForm>({
    resolver: zodResolver(schema),
    defaultValues: { ...DEFAULT_SETTINGS, ...savedPlatform },
  });

  const maintMode = watch('maintenanceMode');

  const onSubmit = (data: SettingsForm) => {
    kvs.prefs.set({ ...kvs.prefs.get(), platform: data });
    localStorage.setItem('nts-platform-settings', JSON.stringify(data));
    logAudit(user.name, `Updated platform settings (${data.platformName})`);
    toast.success(tr('Settings saved', 'सेटिङ बचत गरियो'));
  };

  const toggleIntegration = (id: string, name: string) => {
    const next = { ...integrations, [id]: !integrations[id] };
    setIntegrations(next);
    kvs.prefs.set({ ...kvs.prefs.get(), integrations: next });
    toast.info(
      next[id]
        ? tr(`${name} connected`, `${name} जोडियो`)
        : tr(`${name} disconnected`, `${name} विच्छेद गरियो`),
    );
  };

  const handleResetDemo = () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('nts-'))
      .forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Platform Settings', 'प्रणाली सेटिङहरू')}
        subtitle={tr('प्लेटफर्म कन्फिगरेसन, एकीकरण र डेमो डेटा व्यवस्थापन', 'प्लेटफर्म कन्फिगरेसन, एकीकरण र डेमो डेटा व्यवस्थापन')}
        actions={
          <div className="flex items-center gap-2">
            <LangToggle />
            <ThemeToggle />
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card title={tr('General configuration', 'सामान्य कन्फिगरेसन')}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input label={tr('Platform name', 'प्लेटफर्म नाम')} error={errors.platformName?.message} {...register('platformName')} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label={tr('Support phone', 'सहायता फोन')} error={errors.supportPhone?.message} {...register('supportPhone')} />
                <Input label={tr('Support email', 'सहायता इमेल')} error={errors.supportEmail?.message} {...register('supportEmail')} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label={tr('Default language', 'पूर्वनिर्धारित भाषा')}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'ne', label: 'नेपाली (Nepali)' },
                  ]}
                  {...register('defaultLang')}
                />
                <Input label={tr('Currency', 'मुद्रा')} readOnly {...register('currency')} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label={tr('OTP expiry (minutes)', 'OTP म्याद (मिनेट)')} type="number" error={errors.otpExpiryMin?.message} {...register('otpExpiryMin')} />
                <Input label={tr('Session timeout (minutes)', 'सत्र समयसीमा (मिनेट)')} type="number" error={errors.sessionTimeoutMin?.message} {...register('sessionTimeoutMin')} />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-black/5 p-3.5 dark:border-white/10">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{tr('Maintenance mode', 'मर्मत मोड')}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tr('Temporarily pause passenger bookings during upgrades.', 'अपग्रेडको समयमा यात्रु बुकिङ अस्थायी रूपमा रोक्नुहोस्।')}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={maintMode}
                  aria-label={tr('Toggle maintenance mode', 'मर्मत मोड टगल')}
                  onClick={() => setValue('maintenanceMode', !maintMode)}
                  className={cn('relative h-6 w-11 rounded-full transition-colors', maintMode ? 'bg-danger' : 'bg-slate-300 dark:bg-white/20')}
                >
                  <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform', maintMode ? 'left-[22px]' : 'left-0.5')} />
                </button>
              </div>

              <div className="flex justify-end">
                <Button type="submit" loading={isSubmitting}>
                  <Save className="h-4 w-4" />
                  {tr('Save settings', 'सेटिङ बचत गर्नुहोस्')}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card title={tr('Admin profile', 'प्रशासक प्रोफाइल')} action={<Shield className="h-5 w-5 text-primary" />}>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <User className="h-6 w-6" />
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{user.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{user.phone} · {user.city}</p>
                <Badge tone="primary" className="mt-1">{user.role}</Badge>
              </div>
            </div>
          </Card>

          <Card title={tr('Integrations', 'बाह्य एकीकरणहरू')} action={<Plug className="h-5 w-5 text-secondary dark:text-blue-300" />}>
            <div className="space-y-3">
              {INTEGRATIONS.map((intg) => {
                const connected = !!integrations[intg.id];
                return (
                  <div key={intg.id} className="flex items-center justify-between gap-3 rounded-xl border border-black/5 p-3 dark:border-white/10">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{intg.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{intg.desc}</p>
                    </div>
                    <Button
                      size="sm"
                      variant={connected ? 'success' : 'outline'}
                      onClick={() => toggleIntegration(intg.id, intg.name)}
                    >
                      {connected ? tr('Connected', 'जोडिएको') : tr('Disconnected', 'विच्छेद')}
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card title={tr('Danger zone', 'खतरा क्षेत्र')} action={<AlertTriangle className="h-5 w-5 text-danger" />}>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
              {tr(
                'Reset all local demo collections, bookings, alerts, and preferences back to initial seed data.',
                'सबै स्थानीय डेमो डेटा, बुकिङ, अलर्ट र सेटिङहरू प्रारम्भिक अवस्थामा रिसेट गर्नुहोस्।',
              )}
            </p>
            <Button variant="danger" full onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-4 w-4" />
              {tr('Reset demo data', 'डेमो डेटा रिसेट गर्नुहोस्')}
            </Button>
          </Card>
        </div>
      </div>

      <ConfirmModal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={handleResetDemo}
        danger
        title={tr('Reset all demo data?', 'सबै डेमो डेटा रिसेट गर्ने हो?')}
        message={tr(
          'This clears all nts-* keys from localStorage and reloads the application.',
          'यसले localStorage बाट सबै nts-* डेटा हटाई एप पुनः लोड गर्नेछ।',
        )}
        confirmLabel={tr('Reset & reload', 'रिसेट र पुन: लोड')}
      />
    </div>
  );
}
