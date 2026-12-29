import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ban, CheckCircle, Plus, UserPlus } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable, { type Column } from '@/components/common/Table';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Select from '@/components/common/Select';
import Input from '@/components/common/Input';
import Modal from '@/components/common/Modal';
import { useQuery } from '@/services/db';
import { createUser, listUsers, setUserStatus } from '@/services/adminService';
import { useCurrentUser } from '@/hooks/useAuth';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';
import { fmtDate, initials, normalizePhone, validNepalPhone } from '@/utils/format';
import type { Role, User, UserStatus } from '@/types/user';

const userSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().refine(validNepalPhone, 'Enter a valid Nepal phone (+977 98/97...)'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  role: z.enum(['passenger', 'driver', 'operator', 'admin']),
  city: z.string().min(2, 'City is required'),
  status: z.enum(['active', 'pending']),
  licenseNo: z.string().optional(),
  company: z.string().optional(),
});
type UserForm = z.infer<typeof userSchema>;

export default function Users() {
  const { tr } = useT();
  const navigate = useNavigate();
  const actor = useCurrentUser();
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [addOpen, setAddOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const usersQ = useQuery(
    () => listUsers({ role: (roleFilter || undefined) as Role | undefined, status: (statusFilter || undefined) as UserStatus | undefined }),
    [roleFilter, statusFilter],
  );

  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    defaultValues: { role: 'passenger', status: 'active', city: 'Kathmandu' },
  });
  const selectedRole = watch('role');

  const toggleBlock = async (e: React.MouseEvent, u: User) => {
    e.stopPropagation();
    const next: UserStatus = u.status === 'blocked' ? 'active' : 'blocked';
    setBusyId(u.id);
    try {
      await setUserStatus(u.id, next, actor.name);
      toast.success(
        next === 'blocked' ? tr('User blocked', 'प्रयोगकर्ता रोकियो') : tr('User unblocked', 'प्रयोगकर्ता खोलियो'),
        u.name,
      );
      usersQ.reload();
    } catch (err) {
      toast.error(tr('Action failed', 'कार्य असफल भयो'), (err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const onCreate = async (data: UserForm) => {
    try {
      await createUser(
        {
          name: data.name,
          phone: normalizePhone(data.phone),
          email: data.email || undefined,
          role: data.role,
          status: data.status,
          city: data.city,
          licenseNo: data.role === 'driver' ? data.licenseNo || undefined : undefined,
          company: data.role === 'operator' ? data.company || undefined : undefined,
        },
        actor.name,
      );
      toast.success(tr('User created', 'प्रयोगकर्ता थपियो'), data.name);
      setAddOpen(false);
      reset();
      usersQ.reload();
    } catch (err) {
      toast.error(tr('Could not create user', 'प्रयोगकर्ता थप्न सकिएन'), (err as Error).message);
    }
  };

  const columns: Column<User>[] = useMemo(() => [
    {
      key: 'name',
      header: tr('User', 'प्रयोगकर्ता'),
      sortValue: (u) => u.name,
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xs font-extrabold text-primary">
            {initials(u.name)}
          </div>
          <div>
            <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{u.phone}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: tr('Role', 'भूमिका'),
      sortValue: (u) => u.role,
      render: (u) => <Badge tone={u.role === 'admin' ? 'primary' : u.role === 'operator' ? 'accent' : u.role === 'driver' ? 'secondary' : 'neutral'}>{u.role}</Badge>,
    },
    { key: 'city', header: tr('City', 'शहर'), sortValue: (u) => u.city },
    {
      key: 'status',
      header: tr('Status', 'स्थिति'),
      sortValue: (u) => u.status,
      render: (u) => <Badge tone={statusTone(u.status)} dot>{u.status}</Badge>,
    },
    {
      key: 'createdAt',
      header: tr('Joined', 'दर्ता मिति'),
      sortValue: (u) => u.createdAt,
      render: (u) => <span className="text-xs text-slate-500 dark:text-slate-400">{fmtDate(u.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: tr('Actions', 'कार्य'),
      render: (u) => (
        <Button
          variant={u.status === 'blocked' ? 'success' : 'outline'}
          size="sm"
          loading={busyId === u.id}
          onClick={(e) => toggleBlock(e, u)}
        >
          {u.status === 'blocked' ? <><CheckCircle className="h-3.5 w-3.5" />{tr('Unblock', 'खोल्नुहोस्')}</> : <><Ban className="h-3.5 w-3.5 text-danger" />{tr('Block', 'रोक्नुहोस्')}</>}
        </Button>
      ),
    },
  ], [tr, busyId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('Users Directory', 'प्रयोगकर्ता निर्देशिका')}
        subtitle={tr('सबै यात्रु, चालक, सञ्चालक र प्रशासकहरू · Manage accounts & access', 'सबै यात्रु, चालक, सञ्चालक र प्रशासकहरू')}
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />{tr('Add User', 'प्रयोगकर्ता थप्नुहोस्')}
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={usersQ.data}
        rowKey={(u) => u.id}
        loading={usersQ.loading}
        searchText={(u) => `${u.name} ${u.phone} ${u.city} ${u.email ?? ''} ${u.company ?? ''}`}
        onRowClick={(u) => navigate(`/admin/users/${u.id}`)}
        emptyTitle={tr('No users match your filters', 'कुनै प्रयोगकर्ता भेटिएन')}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label={tr('Filter by role', 'भूमिका अनुसार छान्नुहोस्')}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              placeholder={tr('All roles', 'सबै भूमिका')}
              options={[
                { value: 'passenger', label: tr('Passenger', 'यात्रु') },
                { value: 'driver', label: tr('Driver', 'चालक') },
                { value: 'operator', label: tr('Operator', 'सञ्चालक') },
                { value: 'admin', label: tr('Admin', 'प्रशासक') },
              ]}
            />
            <Select
              aria-label={tr('Filter by status', 'स्थिति अनुसार छान्नुहोस्')}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder={tr('All statuses', 'सबै स्थिति')}
              options={[
                { value: 'active', label: tr('Active', 'सक्रिय') },
                { value: 'pending', label: tr('Pending', 'बाँकी') },
                { value: 'blocked', label: tr('Blocked', 'रोकिएको') },
                { value: 'rejected', label: tr('Rejected', 'अस्वीकृत') },
              ]}
            />
          </div>
        }
      />

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={tr('Add New User', 'नयाँ प्रयोगकर्ता थप्नुहोस्')}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddOpen(false)}>{tr('Cancel', 'रद्द गर्नुहोस्')}</Button>
            <Button type="submit" form="add-user-form" loading={isSubmitting}>
              <UserPlus className="h-4 w-4" />{tr('Create User', 'प्रयोगकर्ता बनाउनुहोस्')}
            </Button>
          </>
        }
      >
        <form id="add-user-form" onSubmit={handleSubmit(onCreate)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={tr('Full Name', 'पूरा नाम')} placeholder="e.g. Aarav Shrestha" error={errors.name?.message} {...register('name')} />
            <Input label={tr('Phone', 'फोन नम्बर')} placeholder="+977 9841000000" error={errors.phone?.message} {...register('phone')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={tr('Email (optional)', 'इमेल (ऐच्छिक)')} placeholder="user@example.np" error={errors.email?.message} {...register('email')} />
            <Input label={tr('City', 'शहर')} placeholder="Kathmandu" error={errors.city?.message} {...register('city')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label={tr('Role', 'भूमिका')}
              error={errors.role?.message}
              options={[
                { value: 'passenger', label: tr('Passenger', 'यात्रु') },
                { value: 'driver', label: tr('Driver', 'चालक') },
                { value: 'operator', label: tr('Operator', 'सञ्चालक') },
                { value: 'admin', label: tr('Admin', 'प्रशासक') },
              ]}
              {...register('role')}
            />
            <Select
              label={tr('Initial Status', 'सुरुवाती स्थिति')}
              error={errors.status?.message}
              options={[
                { value: 'active', label: tr('Active', 'सक्रिय') },
                { value: 'pending', label: tr('Pending', 'बाँकी') },
              ]}
              {...register('status')}
            />
          </div>
          {selectedRole === 'driver' && (
            <Input label={tr('License No.', 'लाइसेन्स नं.')} placeholder="BA-03-0045512" {...register('licenseNo')} />
          )}
          {selectedRole === 'operator' && (
            <Input label={tr('Company Name', 'कम्पनीको नाम')} placeholder="e.g. Sajha Yatayat" {...register('company')} />
          )}
        </form>
      </Modal>
    </div>
  );
}
