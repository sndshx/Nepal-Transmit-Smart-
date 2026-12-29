import { useNavigate } from 'react-router-dom';
import { Bus, Building2, Globe, IdCard, LogOut, MapPin, Moon, Phone, Sun } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge, { statusTone } from '@/components/common/Badge';
import VehicleIcon from '@/components/nepal/VehicleIcon';
import { useAuth, useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useLangStore } from '@/store/langStore';
import { useThemeStore } from '@/store/themeStore';
import { cols } from '@/services/collections';
import { initials } from '@/utils/format';

export default function Profile() {
  const user = useCurrentUser();
  const { logout } = useAuth();
  const { tr, lang } = useT();
  const toggleLang = useLangStore((s) => s.toggle);
  const { theme, toggle: toggleTheme } = useThemeStore();
  const nav = useNavigate();

  const vehicle = cols.vehicles.all().find((v) => v.driverId === user.id);
  const operatorId = vehicle?.operatorId ?? user.company;
  const operator = operatorId ? cols.users.get(operatorId) : undefined;

  const handleLogout = () => {
    logout();
    nav('/login');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={tr('Driver profile', 'चालक प्रोफाइल')}
        subtitle={tr('खाता, लाइसेन्स र गाडी विवरण', 'खाता, लाइसेन्स र गाडी विवरण')}
      />

      {/* Driver identity */}
      <Card className="flex items-center gap-3.5 p-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-lg font-extrabold text-white">
          {initials(user.name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-base font-extrabold text-slate-900 dark:text-white">
              {lang === 'ne' ? (user.nameNe ?? user.name) : user.name}
            </h2>
            <Badge tone={statusTone(user.status)}>{user.status}</Badge>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Phone className="h-3.5 w-3.5" /> {user.phone}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="h-3.5 w-3.5" /> {user.city}
          </p>
        </div>
      </Card>

      {/* License & Operator */}
      <Card title={tr('License & operator', 'लाइसेन्स र अपरेटर')}>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <IdCard className="h-4 w-4 text-primary" />
              {tr('License number', 'लाइसेन्स नम्बर')}
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {user.licenseNo ?? 'BA-03-0000000'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Building2 className="h-4 w-4 text-secondary" />
              {tr('Operator', 'अपरेटर')}
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {operator?.company ?? operator?.name ?? tr('Unassigned', 'तोकिएको छैन')}
            </span>
          </div>
        </div>
      </Card>

      {/* Assigned Vehicle */}
      <Card title={tr('Assigned vehicle', 'तोकिएको गाडी')}>
        {vehicle ? (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">{vehicle.plate}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {vehicle.type} · {tr('Capacity', 'क्षमता')}: {vehicle.capacity} · {vehicle.year}
              </p>
            </div>
            <VehicleIcon type={vehicle.type} className="h-12 w-auto" />
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Bus className="h-4 w-4" />
            <span>{tr('Ask your operator to assign a vehicle', 'कृपया आफ्नो अपरेटरलाई गाडी तोक्न अनुरोध गर्नुहोस्')}</span>
          </div>
        )}
      </Card>

      {/* Preferences */}
      <Card title={tr('Preferences', 'प्राथमिकताहरू')}>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <Globe className="h-4 w-4 text-primary" />
              {tr('Language', 'भाषा')}
            </span>
            <Button size="sm" variant="outline" onClick={toggleLang}>
              {lang === 'en' ? 'नेपाली' : 'English'}
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              {theme === 'dark' ? <Moon className="h-4 w-4 text-accent" /> : <Sun className="h-4 w-4 text-accent" />}
              {tr('Theme', 'थिम')}
            </span>
            <Button size="sm" variant="outline" onClick={toggleTheme}>
              {theme === 'dark' ? tr('Dark', 'डार्क') : tr('Light', 'लाइट')}
            </Button>
          </div>
        </div>
      </Card>

      <Button variant="danger" size="lg" full onClick={handleLogout}>
        <LogOut className="h-4 w-4" />
        {tr('Log out', 'लगआउट')}
      </Button>
    </div>
  );
}
