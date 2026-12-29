import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, RefreshCw, ShieldCheck } from 'lucide-react';
import AuthShell from '@/components/public/AuthShell';
import Button from '@/components/common/Button';
import { useT } from '@/i18n';
import { dashboardFor, useAuthStore } from '@/store/authStore';
import * as authService from '@/services/authService';
import { toast } from '@/store/notificationStore';
import { cn } from '@/utils/format';

export default function VerifyOtp() {
  const { tr } = useT();
  const pending = useAuthStore((s) => s.pending);
  const setSession = useAuthStore((s) => s.setSession);
  const setPending = useAuthStore((s) => s.setPending);
  const navigate = useNavigate();

  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(30);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [awaitingApproval, setAwaitingApproval] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  if (!pending && !awaitingApproval) {
    return <Navigate to="/login" replace />;
  }

  const handleChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    setError('');
    if (clean && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] ?? '');
    setDigits(next);
    setError('');
    const focusIdx = Math.min(pasted.length, 5);
    inputsRef.current[focusIdx]?.focus();
  };

  const handleResend = async () => {
    if (!pending || countdown > 0) return;
    const res = await authService.sendOtp(pending.phone);
    setCountdown(30);
    toast.info(tr('OTP Resent', 'ओटीपी पुनः पठाइयो'), res.hint);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pending) return;
    const otp = digits.join('');
    if (otp.length < 6) {
      setError(tr('Please enter all 6 digits.', 'कृपया ६ अंकको ओटीपी राख्नुहोस्।'));
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await authService.verifyOtp(pending, otp);
      if (res.kind === 'session') {
        setSession(res.session);
        setPending(null);
        toast.success(tr('Welcome!', 'स्वागत छ!'), tr('Signed in successfully.', 'सफलतापूर्वक लगइन भयो।'));
        navigate(dashboardFor(res.session.user.role), { replace: true });
      } else if (res.kind === 'pending_approval') {
        setPending(null);
        setAwaitingApproval(true);
        toast.info(tr('Registration submitted', 'दर्ता पेश गरियो'), tr('Your account awaits admin approval.', 'तपाईंको खाता प्रशासकको स्वीकृतिको प्रतीक्षामा छ।'));
      } else {
        setPending(null);
        toast.success(tr('Account verified', 'खाता प्रमाणित भयो'), tr('You can now sign in with OTP.', 'अब तपाईं ओटीपीबाट लगइन गर्न सक्नुहुन्छ।'));
        navigate('/login', { replace: true });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : tr('Invalid OTP', 'गलत ओटीपी');
      setError(msg);
      toast.error(tr('Verification failed', 'प्रमाणीकरण असफल'), msg);
    } finally {
      setLoading(false);
    }
  };

  if (awaitingApproval) {
    return (
      <AuthShell
        title={tr('Awaiting Admin Approval', 'प्रशासकको स्वीकृतिको प्रतीक्षामा')}
        subtitleNe="तपाईंको आवेदन सफलतापूर्वक दर्ता भयो"
        subtitleEn={tr('Thank you for registering with Nepal Transit Smart.', 'नेपाल ट्रान्जिट स्मार्टमा दर्ता गर्नुभएकोमा धन्यवाद।')}
      >
        <div className="rounded-2xl border border-success/30 bg-success/10 p-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <h2 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
            {tr('Application Under Review', 'आवेदन समीक्षाधीन छ')}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {tr(
              'Driver and Operator accounts require quick verification by our admin team. You will be notified once approved.',
              'चालक र सञ्चालक खाताहरू हाम्रो प्रशासक टोलीद्वारा प्रमाणित गरिन्छ। स्वीकृत भएपछि तपाईंलाई जानकारी दिइनेछ।'
            )}
          </p>
          <div className="mt-6">
            <Link to="/login">
              <Button size="lg">{tr('Back to Login', 'लगइनमा फर्कनुहोस्')}</Button>
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={tr('Verify OTP', 'ओटीपी प्रमाणित गर्नुहोस्')}
      subtitleNe="६ अंकको कोड राख्नुहोस्"
      subtitleEn={tr(`Enter the 6-digit code sent to ${pending?.phone ?? ''}.`, `${pending?.phone ?? ''} मा पठाइएको ६ अंकको कोड राख्नुहोस्।`)}
    >
      <div className="mb-5 flex items-center justify-between rounded-xl border border-accent/40 bg-accent/15 px-3.5 py-2.5 text-xs font-semibold text-amber-900 dark:text-accent">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4" /> Demo OTP: 123456
        </span>
        <button
          type="button"
          onClick={() => { setDigits('123456'.split('')); setError(''); }}
          className="font-bold underline hover:opacity-80"
        >
          {tr('Auto-fill', 'स्वतः भर्नुहोस्')}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
            {tr('6-Digit Verification Code', '६ अंकको प्रमाणीकरण कोड')}
          </label>
          <div className="flex justify-between gap-2" role="group" aria-label="OTP digits">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { inputsRef.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                aria-label={`OTP digit ${i + 1}`}
                value={d}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={handlePaste}
                className={cn(
                  'h-12 w-full max-w-[54px] rounded-xl border bg-white text-center text-lg font-extrabold text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30 dark:bg-navy-600 dark:text-white',
                  error ? 'border-danger' : 'border-slate-300 dark:border-white/20'
                )}
              />
            ))}
          </div>
          {error && <p role="alert" className="mt-2 text-xs font-medium text-danger">{error}</p>}
        </div>

        <Button type="submit" full size="lg" loading={loading}>
          {tr('Verify & Continue', 'प्रमाणित गरी अगाडि बढ्नुहोस्')}
        </Button>

        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
          <button
            type="button"
            disabled={countdown > 0}
            onClick={handleResend}
            className="inline-flex items-center gap-1.5 font-bold text-secondary disabled:cursor-not-allowed disabled:opacity-50 dark:text-accent"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {countdown > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {tr(`Resend in ${countdown}s`, `${countdown} सेकेन्डमा पुनः पठाउनुहोस्`)}
              </span>
            ) : (
              tr('Resend OTP', 'ओटीपी पुनः पठाउनुहोस्')
            )}
          </button>
          <Link to="/login" className="font-semibold hover:underline">
            {tr('Change number', 'नम्बर बदल्नुहोस्')}
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
