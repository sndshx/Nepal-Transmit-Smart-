import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, ArrowLeft, ArrowRight } from 'lucide-react';
import AuthShell from '@/components/public/AuthShell';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { useT } from '@/i18n';
import { useAuthStore } from '@/store/authStore';
import * as authService from '@/services/authService';
import { validNepalPhone } from '@/utils/format';
import { toast } from '@/store/notificationStore';

export default function ForgotPassword() {
  const { tr } = useT();
  const setPending = useAuthStore((s) => s.setPending);
  const navigate = useNavigate();

  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validNepalPhone(phone)) {
      setError(tr('Enter a valid Nepal mobile number (+977 98XXXXXXXX).', 'मान्य नेपाली मोबाइल नम्बर राख्नुहोस्।'));
      return;
    }
    setLoading(true);
    try {
      await authService.requestReset(phone);
      const res = await authService.sendOtp(phone);
      setPending({ phone, role: 'passenger', mode: 'reset' });
      toast.info(tr('Recovery OTP Sent', 'पुनःप्राप्ति ओटीपी पठाइयो'), res.hint);
      navigate('/verify-otp');
    } catch (err) {
      const msg = err instanceof Error ? err.message : tr('Account not found', 'खाता फेला परेन');
      setError(msg);
      toast.error(tr('Recovery failed', 'पुनःप्राप्ति असफल'), msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={tr('Recover Account', 'खाता पुनःप्राप्त गर्नुहोस्')}
      subtitleNe="मोबाइल नम्बरबाट खाता प्रमाणीकरण"
      subtitleEn={tr('Enter your registered Nepal mobile number to receive a recovery OTP.', 'पुनःप्राप्ति ओटीपी प्राप्त गर्न दर्ता गरिएको मोबाइल नम्बर राख्नुहोस्।')}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label={tr('Registered Mobile Number', 'दर्ता गरिएको मोबाइल नम्बर')}
          name="phone"
          type="tel"
          placeholder="+977 9812345678"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={error}
          icon={<Phone className="h-4 w-4" />}
          hint={tr('Try +977 9812345678 for the demo passenger account.', 'डेमो खाताको लागि +977 9812345678 प्रयोग गर्नुहोस्।')}
        />

        <Button type="submit" full size="lg" loading={loading}>
          {tr('Send Recovery OTP', 'पुनःप्राप्ति ओटीपी पठाउनुहोस्')}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm font-bold text-secondary hover:underline dark:text-accent">
          <ArrowLeft className="h-4 w-4" />
          {tr('Back to Login', 'लगइनमा फर्कनुहोस्')}
        </Link>
      </div>
    </AuthShell>
  );
}
