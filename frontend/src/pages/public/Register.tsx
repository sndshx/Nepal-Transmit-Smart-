import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Phone, ArrowRight } from 'lucide-react';
import AuthShell from '@/components/public/AuthShell';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import { useT } from '@/i18n';
import { useAuth } from '@/hooks/useAuth';
import { dashboardFor, useAuthStore } from '@/store/authStore';
import * as authService from '@/services/authService';
import { cities } from '@/mocks/stops';
import { validNepalPhone, normalizePhone, cn } from '@/utils/format';
import { toast } from '@/store/notificationStore';
import type { Role } from '@/types/user';

const REG_ROLES: { id: Exclude<Role, 'admin'>; en: string; ne: string; noteEn: string; noteNe: string }[] = [
  { id: 'passenger', en: 'Passenger', ne: 'यात्रु', noteEn: 'Instant access', noteNe: 'तुरुन्त सुरु' },
  { id: 'driver', en: 'Driver', ne: 'चालक', noteEn: 'Admin approval', noteNe: 'प्रशासक स्वीकृति' },
  { id: 'operator', en: 'Operator', ne: 'सञ्चालक', noteEn: 'Admin approval', noteNe: 'प्रशासक स्वीकृति' },
];

export default function Register() {
  const { tr, lang } = useT();
  const { user } = useAuth();
  const setPending = useAuthStore((s) => s.setPending);
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Kathmandu');
  const [role, setRole] = useState<Exclude<Role, 'admin'>>('passenger');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; agreed?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    try {
      const session = await authService.loginWithGoogle(role);
      setSession(session);
      toast.success(tr('Signed in with Google', 'Google बाट लगइन सफल'), session.user.name);
      navigate(dashboardFor(session.user.role));
    } finally {
      setGoogleLoading(false);
    }
  };

  if (user) return <Navigate to={dashboardFor(user.role)} replace />;

  const cityOptions = cities.map((c) => ({
    value: c.name,
    label: lang === 'ne' ? `${c.nameNe} (${c.name})` : `${c.name} · ${c.nameNe}`,
  }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErr: typeof errors = {};
    if (name.trim().length < 2) nextErr.name = tr('Enter your full name.', 'आफ्नो पूरा नाम लेख्नुहोस्।');
    if (!validNepalPhone(phone)) nextErr.phone = tr('Enter a valid Nepal mobile number (+977 98XXXXXXXX).', 'मान्य नेपाली मोबाइल नम्बर राख्नुहोस्।');
    if (!agreed) nextErr.agreed = tr('Please accept the Terms and Privacy Policy.', 'कृपया सेवा सर्त र गोपनीयता नीति स्वीकार गर्नुहोस्।');
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setLoading(true);
    try {
      const formattedPhone = normalizePhone(phone);
      await authService.requestRegister({ phone: formattedPhone, role });
      const res = await authService.sendOtp(formattedPhone);
      setPending({ phone: formattedPhone, role, mode: 'register', name: name.trim(), city });
      toast.info(tr('OTP Sent', 'ओटीपी पठाइयो'), res.hint);
      navigate('/verify-otp');
    } catch (err) {
      const msg = err instanceof Error ? err.message : tr('Registration failed', 'दर्ता असफल भयो');
      setErrors({ form: msg });
      toast.error(tr('Cannot register', 'दर्ता हुन सकेन'), msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={tr('Create your account', 'नयाँ खाता खोल्नुहोस्')}
      subtitleNe="नेपाल ट्रान्जिट स्मार्टमा सामेल हुनुहोस्"
      subtitleEn={tr('Join passengers, drivers and fleet operators across Nepal.', 'नेपालभरका यात्रु, चालक र सवारी सञ्चालकहरूसँग जोडिनुहोस्।')}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errors.form && (
          <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs font-semibold text-danger">
            {errors.form}
          </div>
        )}

        <div>
          <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">
            {tr('Account Type', 'खाताको प्रकार')}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {REG_ROLES.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={cn(
                    'rounded-xl border p-2.5 text-left transition',
                    active
                      ? 'border-primary bg-primary/10 text-primary dark:bg-primary/20 dark:text-white'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5'
                  )}
                >
                  <span className="block text-xs font-bold">{tr(r.en, r.ne)}</span>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400">{tr(r.noteEn, r.noteNe)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Input
          label={tr('Full Name', 'पूरा नाम')}
          name="name"
          placeholder={tr('e.g. Aarav Shrestha', 'जस्तै: आरव श्रेष्ठ')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          icon={<User className="h-4 w-4" />}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label={tr('Mobile Number', 'मोबाइल नम्बर')}
            name="phone"
            type="tel"
            placeholder="98XXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={errors.phone}
            icon={<Phone className="h-4 w-4" />}
          />
          <Select
            label={tr('City', 'शहर')}
            name="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            options={cityOptions}
          />
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
            />
            <span>
              {tr('I agree to the', 'म')}{' '}
              <Link to="/terms" className="font-bold text-primary hover:underline dark:text-accent">
                {tr('Terms of Service', 'सेवाका सर्तहरू')}
              </Link>{' '}
              {tr('and', 'र')}{' '}
              <Link to="/privacy" className="font-bold text-primary hover:underline dark:text-accent">
                {tr('Privacy Policy', 'गोपनीयता नीति')}
              </Link>
              {tr('.', ' मा सहमत छु।')}
            </span>
          </label>
          {errors.agreed && <p role="alert" className="mt-1 text-xs font-medium text-danger">{errors.agreed}</p>}
        </div>

        <Button type="submit" full size="lg" loading={loading}>
          {tr('Continue & Send OTP', 'अगाडि बढ्नुहोस् र ओटीपी पठाउनुहोस्')}
          <ArrowRight className="h-4 w-4" />
        </Button>

        <Button type="button" variant="outline" full size="lg" loading={googleLoading} onClick={handleGoogleSignUp}>
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
          </svg>
          {tr('Continue with Google', 'Google बाट खोल्नुहोस्')}
        </Button>

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-600 transition hover:border-primary/40 hover:text-primary dark:border-white/15 dark:text-slate-300 dark:hover:text-accent"
          >
            <ArrowLeft className="h-3 w-3" />
            {tr('Back to Login', 'लगइनमा फर्कनुहोस्')}
          </button>
        </div>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
        {tr('Already have an account?', 'पहिले नै खाता छ?')}{' '}
        <Link to="/login" className="font-bold text-primary hover:underline dark:text-accent">
          {tr('Log in', 'लगइन गर्नुहोस्')}
        </Link>
      </p>
    </AuthShell>
  );
}
