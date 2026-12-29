import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Bookmark, Bot, ChevronRight, Edit3, HardDrive, LogOut,
  Settings as SettingsIcon, ShieldAlert, TicketCheck, Wallet as WalletIcon,
} from 'lucide-react';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import { useAuth, useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import * as authService from '@/services/authService';
import * as bookingService from '@/services/bookingService';
import * as routeService from '@/services/routeService';
import * as walletService from '@/services/walletService';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/notificationStore';
import { initials, validNepalPhone } from '@/utils/format';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().refine(validNepalPhone, 'Enter a valid Nepal phone number'),
  city: z.string().min(2, 'City is required'),
});
type ProfileForm = z.infer<typeof profileSchema>;

export default function Profile() {
  const user = useCurrentUser();
  const { session, logout } = useAuth();
  const setSession = useAuthStore((s) => s.setSession);
  const { tr } = useT();
  const navigate = useNavigate();

  const bookingsQ = useQuery(() => bookingService.listBookings({ userId: user.id }), [user.id]);
  const savedQ = useQuery(() => routeService.listSavedRoutes(user.id), [user.id]);
  const walletQ = useQuery(() => walletService.getWallet(user.id), [user.id]);

  const [editOpen, setEditOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone, city: user.city },
  });

  const onSave = form.handleSubmit(async (values) => {
    try {
      const updated = await authService.updateProfile(user.id, values);
      if (session) setSession({ ...session, user: updated });
      toast.success(tr('Profile updated', 'प्रोफाइल अपडेट भयो'));
      setEditOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Update failed', 'अपडेट असफल'));
    }
  });

  const handleLogout = () => {
    logout();
    setLogoutOpen(false);
    navigate('/login');
  };

  const quickLinks = [
    { to: '/app/wallet', label: tr('Wallet & Top-up', 'वालेट र रिचार्ज'), icon: WalletIcon },
    { to: '/app/passes', label: tr('Passes & Rewards', 'पास र पुरस्कार'), icon: TicketCheck },
    { to: '/app/saved', label: tr('Saved Routes', 'सुरक्षित रुटहरू'), icon: Bookmark },
    { to: '/app/settings', label: tr('Settings', 'सेटिङहरू'), icon: SettingsIcon },
    { to: '/app/offline', label: tr('Offline Mode', 'अफलाइन मोड'), icon: HardDrive },
    { to: '/app/assistant', label: tr('AI Assistant', 'एआई सहायक'), icon: Bot },
    { to: '/app/sos', label: tr('Emergency SOS', 'आपतकालीन SOS'), icon: ShieldAlert },
  ];

  return (
    <div className="space-y-4">
      {/* Header card */}
      <Card className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-lg font-extrabold text-white shadow-soft">
            {initials(user.name)}
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{user.name}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">{user.phone}</p>
            <p className="text-xs font-semibold text-secondary dark:text-blue-300">{user.city}</p>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            form.reset({ name: user.name, phone: user.phone, city: user.city });
            setEditOpen(true);
          }}
        >
          <Edit3 className="h-3.5 w-3.5" aria-hidden />
          {tr('Edit', 'सम्पादन')}
        </Button>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="p-3 text-center">
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">{bookingsQ.data?.length ?? 0}</p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{tr('Trips', 'यात्रा')}</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">{savedQ.data?.length ?? 0}</p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{tr('Saved', 'बचत')}</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-lg font-extrabold text-accent">{walletQ.data?.points ?? 0}</p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{tr('Points', 'अंक')}</p>
        </Card>
      </div>

      {/* Quick links */}
      <Card padded={false} className="divide-y divide-black/5 overflow-hidden dark:divide-white/10">
        {quickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center justify-between px-4 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-white/5"
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 text-primary" aria-hidden />
                {item.label}
              </span>
              <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden />
            </Link>
          );
        })}
      </Card>

      <Button full variant="danger" onClick={() => setLogoutOpen(true)}>
        <LogOut className="h-4 w-4" aria-hidden />
        {tr('Log out', 'लग आउट')}
      </Button>

      {/* Edit profile modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={tr('Edit profile', 'प्रोफाइल सम्पादन')}>
        <form onSubmit={onSave} className="space-y-3">
          <Input label={tr('Full name', 'पूरा नाम')} error={form.formState.errors.name?.message} {...form.register('name')} />
          <Input label={tr('Phone', 'फोन')} error={form.formState.errors.phone?.message} {...form.register('phone')} />
          <Input label={tr('City', 'शहर')} error={form.formState.errors.city?.message} {...form.register('city')} />
          <Button type="submit" full loading={form.formState.isSubmitting}>
            {tr('Save changes', 'परिवर्तन सुरक्षित गर्नुहोस्')}
          </Button>
        </form>
      </Modal>

      <ConfirmModal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
        danger
        title={tr('Log out?', 'लग आउट गर्ने?')}
        message={tr('You will need to verify your phone OTP to sign back in.', 'फेरि लगइन गर्न OTP प्रमाणित गर्नुपर्नेछ।')}
        confirmLabel={tr('Log out', 'लग आउट')}
      />
    </div>
  );
}
