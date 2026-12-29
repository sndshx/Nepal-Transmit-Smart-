import { useMemo, useState } from 'react';
import { Building2, Car, Shield, Users } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import QueryView from '@/components/common/QueryView';
import KpiCard from '@/components/admin/KpiCard';
import PermissionMatrix from '@/components/admin/PermissionMatrix';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useQuery } from '@/services/db';
import { getPermissions, listUsers, setPermission } from '@/services/adminService';
import { useCurrentUser } from '@/hooks/useAuth';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';

export default function Roles() {
  const { tr } = useT();
  const actor = useCurrentUser();
  const permsQ = useQuery(() => getPermissions(), []);
  const usersQ = useQuery(() => listUsers(), []);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const counts = useMemo(() => {
    const us = usersQ.data ?? [];
    return {
      passenger: us.filter((u) => u.role === 'passenger').length,
      driver: us.filter((u) => u.role === 'driver').length,
      operator: us.filter((u) => u.role === 'operator').length,
      admin: us.filter((u) => u.role === 'admin').length,
    };
  }, [usersQ.data]);

  const handleToggle = async (perm: string, role: string, value: boolean) => {
    const key = `${perm}:${role}`;
    setBusyKey(key);
    try {
      await setPermission(perm, role, value, actor.name);
      toast.success(
        tr('Permission updated', 'अनुमति अद्यावधिक गरियो'),
        `${perm} · ${role} → ${value ? tr('Enabled', 'सक्षम') : tr('Disabled', 'असक्षम')}`,
      );
      permsQ.reload();
    } catch (err) {
      toast.error(tr('Update failed', 'अद्यावधिक असफल'), (err as Error).message);
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Roles & Permissions', 'भूमिका र अनुमतिहरू')}
        subtitle={tr('पहुँच नियन्त्रण तालिका · Role-based access matrix & user distribution', 'पहुँच नियन्त्रण तालिका · भूमिका अनुसार अधिकार')}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label={tr('Passengers', 'यात्रुहरू')} value={counts.passenger} icon={<Users className="h-5 w-5" />} tone="primary" hint={tr('standard commuters', 'नियमित यात्रु')} />
        <KpiCard label={tr('Drivers', 'चालकहरू')} value={counts.driver} icon={<Car className="h-5 w-5" />} tone="secondary" hint={tr('fleet operators', 'सवारी चालक')} />
        <KpiCard label={tr('Operators', 'सञ्चालकहरू')} value={counts.operator} icon={<Building2 className="h-5 w-5" />} tone="accent" hint={tr('transit companies', 'यातायात कम्पनी')} />
        <KpiCard label={tr('Admins', 'प्रशासकहरू')} value={counts.admin} icon={<Shield className="h-5 w-5" />} tone="success" hint={tr('system governance', 'प्रणाली नियन्त्रण')} />
      </div>

      <QueryView q={permsQ} skeleton={<SkeletonCards count={2} />}>
        {(perms) => (
          <PermissionMatrix permissions={perms} onToggle={handleToggle} busyKey={busyKey} />
        )}
      </QueryView>
    </div>
  );
}
