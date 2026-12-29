import { Lock } from 'lucide-react';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';

const ROLES = ['passenger', 'driver', 'operator', 'admin'] as const;
const LOCKED_ADMIN_PERMS = new Set([
  'Approve registrations',
  'Edit fare policy',
  'View audit logs',
  'View live map',
]);

interface Props {
  permissions: Record<string, Record<string, boolean>>;
  onToggle: (perm: string, role: string, value: boolean) => void;
  busyKey?: string | null;
}

export default function PermissionMatrix({ permissions, onToggle, busyKey }: Props) {
  const { tr } = useT();
  const roleLabel = (r: string) =>
    ({
      passenger: tr('Passenger', 'यात्रु'),
      driver: tr('Driver', 'चालक'),
      operator: tr('Operator', 'सञ्चालक'),
      admin: tr('Admin', 'प्रशासक'),
    }[r] ?? r);

  const permNames = Object.keys(permissions);

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500 dark:bg-white/5 dark:text-slate-400">
            <tr>
              <th scope="col" className="px-4 py-3">{tr('Permission', 'अनुमति')}</th>
              {ROLES.map((role) => (
                <th key={role} scope="col" className="px-4 py-3 text-center">{roleLabel(role)}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5 dark:divide-white/5">
            {permNames.map((perm) => (
              <tr key={perm} className="hover:bg-slate-50 dark:hover:bg-white/5">
                <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">{perm}</td>
                {ROLES.map((role) => {
                  const checked = !!permissions[perm]?.[role];
                  const locked = role === 'admin' && LOCKED_ADMIN_PERMS.has(perm);
                  const key = `${perm}:${role}`;
                  return (
                    <td key={role} className="px-4 py-3 text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        aria-label={`${perm} — ${roleLabel(role)}`}
                        disabled={locked || busyKey === key}
                        title={locked ? tr('Locked for system safety', 'प्रणाली सुरक्षाको लागि लक गरिएको') : undefined}
                        onClick={() => onToggle(perm, role, !checked)}
                        className={cn(
                          'relative inline-flex h-6 w-11 items-center rounded-full transition focus:outline-none focus:ring-2 focus:ring-primary/40',
                          checked ? 'bg-primary' : 'bg-slate-300 dark:bg-white/20',
                          locked && 'cursor-not-allowed opacity-75',
                        )}
                      >
                        <span
                          className={cn(
                            'inline-flex h-4 w-4 transform items-center justify-center rounded-full bg-white shadow transition',
                            checked ? 'translate-x-6' : 'translate-x-1',
                          )}
                        >
                          {locked && <Lock className="h-2.5 w-2.5 text-primary" aria-hidden />}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
