import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Phone, ShieldCheck, ArrowRight, UserCheck, Car, Building2 } from 'lucide-react';
import AuthShell from '@/components/public/AuthShell';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { useT } from '@/i18n';
import { useAuth } from '@/hooks/useAuth';
import { dashboardFor, useAuthStore } from '@/store/authStore';
import * as authService from '@/services/authService';
import { demoAccounts, users } from '@/mocks/users';
import { validNepalPhone, cn } from '@/utils/format';
import { toast } from '@/store/notificationStore';
import type { Role } from '@/types/user';

const ROLES: { id: Exclude<Role, 'admin'>; en: string; ne: string; icon: typeof UserCheck }[] = [
  { id: 'passenger', en: 'Passenger', ne: 'यात्रु', icon: UserCheck },
  { id: 'driver', en: 'Driver', ne: 'चालक', icon: Car },
  { id: 'operator', en: 'Operator', ne: 'सञ्चालक', icon: Building2 },
];

const phoneForRole = (role: Role) => users.find((u) => u.id === demoAccounts[role])?.phone ?? '';

export default function Login() {
  const { tr } = useT();
  const { user } = useAuth();
  const setPending = useAuthStore((s) => s.setPending);
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const initialRoleParam = params.get('role') as Exclude<Role, 'admin'> | null;
  const startRole: Exclude<Role, 'admin'> =
    initialRoleParam && ['passenger', 'driver', 'operator'].includes(initialRoleParam)
      ? initialRoleParam
      : 'passenger';

  const [role, setRole] = useState<Exclude<Role, 'admin'>>(startRole);
  const [phone, setPhone] = useState(() => phoneForRole(startRole));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (initialRoleParam && ['passenger', 'driver', 'operator'].includes(initialRoleParam)) {
      setRole(initialRoleParam);
      setPhone(phoneForRole(initialRoleParam));
      setError('');
    }
  }, [initialRoleParam]);

  if (user) return <Navigate to={dashboardFor(user.role)} replace />;

  const selectRole = (r: Exclude<Role, 'admin'>) => {
    setRole(r);
    setPhone(phoneForRole(r));
    setError('');
  };

  const handleGoogleLogin = async () => {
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validNepalPhone(phone)) {
      setError(tr('Enter a valid Nepal mobile number (+977 98XXXXXXXX).', 'मान्य नेपाली मोबाइल नम्बर (+977 98XXXXXXXX) राख्नुहोस्।'));
      return;
    }
    setLoading(true);
    try {
      await authService.requestLogin(phone, role);
      const res = await authService.sendOtp(phone);
      setPending({ phone, role, mode: 'login' });
      toast.info(tr('OTP Sent', 'ओटीपी पठाइयो'), res.hint);
      navigate('/verify-otp');
    } catch (err) {
      const msg = err instanceof Error ? err.message : tr('Unable to sign in', 'लगइन गर्न सकिएन');
      setError(msg);
      toast.error(tr('Login blocked', 'लगइन रोकियो'), msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={tr('Welcome back', 'पुनः स्वागत छ')}
      subtitleNe="खातामा लगइन गर्नुहोस्"
      subtitleEn={tr('Sign in with your Nepal mobile number and one-time OTP.', 'नेपाली मोबाइल नम्बर र ओटीपी प्रयोग गरी लगइन गर्नुहोस्।')}
    >
      {/* Demo Role Switcher */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {tr('Demo Role Switcher', 'डेमो भूमिका छनौट')}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-accent/20 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:text-accent">
            <ShieldCheck className="h-3 w-3" /> {tr('Prefills demo phone', 'डेमो नम्बर भरिन्छ')}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label={tr('Select role', 'भूमिका छान्नुहोस्')}>
          {ROLES.map((r) => {
            const Icon = r.icon;
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRole(r.id)}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition',
                  active
                    ? 'border-primary bg-primary text-white shadow-soft'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {tr(r.en, r.ne)}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label={tr('Mobile Number', 'मोबाइल नम्बर')}
          name="phone"
          type="tel"
          placeholder="+977 9812345678"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={error}
          icon={<Phone className="h-4 w-4" />}
          hint={tr('Demo OTP is 123456 for all accounts.', 'सबै खाताको लागि डेमो ओटीपी 123456 हो।')}
        />

        <div className="flex items-center justify-between text-xs">
          <Link to="/forgot-password" className="font-semibold text-secondary hover:underline dark:text-accent">
            {tr('Forgot password / recover account?', 'पासवर्ड बिर्सनुभयो?')}
          </Link>
        </div>

        <Button type="submit" full size="lg" loading={loading}>
          {tr('Send OTP', 'ओटीपी पठाउनुहोस्')}
          <ArrowRight className="h-4 w-4" />
        </Button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
          <span className="mx-3 shrink text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {tr('or', 'वा')}
          </span>
          <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
        </div>

        <Button type="button" variant="outline" full size="lg" loading={googleLoading} onClick={handleGoogleLogin}>
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
          </svg>
          {tr('Continue with Google', 'Google बाट खोल्नुहोस्')}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
        {tr('New to Nepal Transit Smart?', 'नयाँ प्रयोगकर्ता हुनुहुन्छ?')}{' '}
        <Link to="/register" className="font-bold text-primary hover:underline dark:text-accent">
          {tr('Create an account', 'नयाँ खाता खोल्नुहोस्')}
        </Link>
      </p>
    </AuthShell>
  );
}
