import { ArrowRight, Building2, CheckCircle2, Compass, Navigation, ShieldCheck } from 'lucide-react';
import { useT } from '@/i18n';
import SectionHeading from './SectionHeading';
import TiltCard from './TiltCard';

export type FeatureTabId = 'passenger' | 'operator' | 'admin' | 'platform';

interface ForEveryoneSectionProps {
  onSelectRoleTab: (tab: FeatureTabId) => void;
}

const ROLES = [
  {
    id: 'passenger' as FeatureTabId,
    tab: 'passenger' as FeatureTabId,
    icon: Compass,
    accent: 'from-primary to-rose-500',
    glow: 'rgba(220,20,60,0.22)',
    titleEn: 'Passenger',
    titleNe: 'यात्रु',
    descEn: 'Compare routes, track rides live, and board with QR tickets.',
    descNe: 'रुट तुलना गर्नुहोस्, लाइभ ट्र्याक गर्नुहोस् र QR टिकट लिनुहोस्।',
    bulletsEn: ['Smart route & NPR fare comparison', 'Live ETA & seat availability', 'eSewa / Khalti QR boarding & SOS'],
    bulletsNe: ['स्मार्ट रुट र भाडा तुलना', 'लाइभ ETA र सिट उपलब्धता', 'eSewa / Khalti QR र SOS सुरक्षा'],
  },
  {
    id: 'driver',
    tab: 'operator' as FeatureTabId,
    icon: Navigation,
    accent: 'from-emerald-500 to-teal-600',
    glow: 'rgba(16,185,129,0.22)',
    titleEn: 'Driver',
    titleNe: 'चालक',
    descEn: 'Stream live location pings and manage seats with one tap.',
    descNe: 'एक ट्यापमा लाइभ स्थान र सिट संख्या अपडेट गर्नुहोस्।',
    bulletsEn: ['Lightweight Driver Mobile App', 'One-tap seat & trip status', 'Shift roster & earnings summary'],
    bulletsNe: ['हल्का चालक मोबाइल एप', 'एक ट्यापमा सिट अपडेट', 'सिफ्ट र आम्दानी विवरण'],
  },
  {
    id: 'operator',
    tab: 'operator' as FeatureTabId,
    icon: Building2,
    accent: 'from-accent to-orange-500',
    glow: 'rgba(244,163,0,0.22)',
    titleEn: 'Operator',
    titleNe: 'अपरेटर',
    descEn: 'Full fleet visibility, maintenance alerts, and revenue analytics.',
    descNe: 'पूर्ण सवारी फ्लीट, मर्मत सूचना र आम्दानी विश्लेषण।',
    bulletsEn: ['Vehicle, driver & schedule control', 'Fuel, expense & revenue reports', 'Geofence, speed & expiry alerts'],
    bulletsNe: ['सवारी र समयतालिका व्यवस्थापन', 'इन्धन, खर्च र राजस्व रिपोर्ट', 'जियोफेन्स र कागजात सूचना'],
  },
  {
    id: 'admin',
    tab: 'admin' as FeatureTabId,
    icon: ShieldCheck,
    accent: 'from-secondary to-indigo-500',
    glow: 'rgba(0,56,147,0.24)',
    titleEn: 'Admin',
    titleNe: 'प्रशासक',
    descEn: 'Verify operators, enforce fare policies, and monitor SOS live.',
    descNe: 'अपरेटर प्रमाणीकरण, भाडा नीति र लाइभ SOS अनुगमन।',
    bulletsEn: ['Operator & document verification', 'Fare policy & complaint workflow', '24/7 SOS & live fleet map'],
    bulletsNe: ['अपरेटर र कागजात प्रमाणीकरण', 'भाडा नीति र गुनासो समाधान', '२४/७ SOS र लाइभ नक्सा'],
  },
];

export default function ForEveryoneSection({ onSelectRoleTab }: ForEveryoneSectionProps) {
  const { tr } = useT();

  return (
    <section id="for-everyone" className="relative z-10 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge={tr('For Everyone', 'सबैका लागि')}
          nepaliSub="सबैका लागि"
          title={tr('Built for every role in Nepal’s transit.', 'नेपालको यातायातका हरेक भूमिकाका लागि निर्मित।')}
          description={tr(
            'Whether you commute daily, drive a Safa tempo, manage a fleet, or oversee city mobility.',
            'तपाईं दैनिक यात्रु, चालक, सवारी सञ्चालक वा प्रशासक जो भए पनि।',
          )}
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((role) => {
            const Icon = role.icon;
            const bullets = tr(role.bulletsEn.join('||'), role.bulletsNe.join('||')).split('||');
            return (
              <TiltCard key={role.id} glowColor={role.glow} className="flex flex-col justify-between">
                <div>
                  <div className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${role.accent} text-white shadow-md`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{tr(role.titleEn, role.titleNe)}</h3>
                  <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">{tr(role.descEn, role.descNe)}</p>
                  <ul className="mt-4 space-y-2">
                    {bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectRoleTab(role.tab)}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary transition hover:gap-2.5 dark:text-accent"
                >
                  {tr('Learn more', 'थप हेर्नुहोस्')}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
