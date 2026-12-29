import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bell, Fuel, MapPin, ShieldAlert, TrendingUp, Users } from 'lucide-react';
import PublicPageShell from '@/components/home/PublicPageShell';
import ForEveryoneSection from '@/components/home/ForEveryoneSection';
import SectionHeading from '@/components/home/SectionHeading';
import TiltCard from '@/components/home/TiltCard';
import CtaBandSection from '@/components/home/CtaBandSection';
import { useT } from '@/i18n';

const OPERATOR_TOOLS = [
  { icon: MapPin, en: 'Live Fleet Telemetry', ne: 'लाइभ फ्लीट नक्सा', descEn: 'Track every bus, micro-bus & tempo across corridors in real time.', descNe: 'हरेक बस, माइक्रो र टेम्पोको वास्तविक समयको स्थान हेर्नुहोस्।' },
  { icon: Fuel, en: 'Fuel & Expense Tracking', ne: 'इन्धन र खर्च व्यवस्थापन', descEn: 'Log daily diesel/EV charging costs and spot fuel inefficiencies.', descNe: 'दैनिक इन्धन वा चार्जिङ खर्च र मर्मत अभिलेख राख्नुहोस्।' },
  { icon: Users, en: 'Shift & Roster Planning', ne: 'सिफ्ट र रोस्टर योजना', descEn: 'Assign drivers and conductors cleanly without schedule clashes.', descNe: 'चालक र सह-चालकको सिफ्ट समयतालिका मिलाउनुहोस्।' },
  { icon: Bell, en: 'Document Expiry Alerts', ne: 'कागजात म्याद सूचना', descEn: 'Automatic reminders for bluebook, route permit & license renewals.', descNe: 'ब्लुबुक, रुट परमिट र लाइसेन्स नवीकरणको पूर्व सूचना।' },
  { icon: ShieldAlert, en: 'Geofence & Speed Alerts', ne: 'जियोफेन्स र गति सूचना', descEn: 'Instant alerts when vehicles deviate from routes or overspeed.', descNe: 'रुट बाहिर गएमा वा तीव्र गति भएमा तुरुन्त सूचना।' },
  { icon: TrendingUp, en: 'Revenue & Settlement Reports', ne: 'आम्दानी र सेटलमेन्ट रिपोर्ट', descEn: 'Daily eSewa, Khalti & cash reconciliation in one dashboard.', descNe: 'eSewa, Khalti र नगद आम्दानीको दैनिक हिसाब।' },
];

export default function Operators() {
  const { tr } = useT();
  const navigate = useNavigate();

  return (
    <PublicPageShell showFooter={false}>
      {/* Format 3: Command-Center Split Hero + Live Fleet KPI Panel */}
      <section className="relative overflow-hidden pt-24 pb-8 sm:pt-36 sm:pb-14">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full border border-primary/25 bg-primary/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-primary sm:px-4 sm:py-1 sm:text-[11px]">
              {tr('Fleet & Driver Suite', 'फ्लीट र चालक प्रणाली')}
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-secondary dark:text-white sm:mt-4 sm:text-5xl lg:text-6xl">
              {tr('Built for ', 'सवारी सञ्चालक र चालकका लागि ')}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                {tr('Operators & Drivers.', 'स्मार्ट कमाण्ड।')}
              </span>
            </h1>
            <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-4 sm:text-lg">
              {tr(
                'Digitize your fleet operations, cut fuel waste, and boost passenger trust with live ETAs and QR ticketing.',
                'तपाईंको सवारी फ्लीट डिजिटल बनाउनुहोस्, इन्धन बचत गर्नुहोस् र यात्रुको विश्वास जित्नुहोस्।',
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-7">
              <button
                type="button"
                onClick={() => navigate('/login?role=operator')}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:scale-[1.03] hover:bg-primary-600 sm:px-7 sm:py-3.5 sm:text-sm"
              >
                {tr('Launch Fleet Demo', 'फ्लीट डेमो हेर्नुहोस्')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white/85 p-5 shadow-lift backdrop-blur-md dark:border-white/10 dark:bg-navy-800/85 sm:rounded-3xl sm:p-7 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-black/10 pb-3 dark:border-white/10">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                {tr('Live Fleet Snapshot', 'लाइभ फ्लीट स्थिति')}
              </span>
              <span className="text-[11px] font-bold text-slate-400">Kathmandu Ring Road</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-xl font-black text-secondary dark:text-white sm:text-2xl">42</div>
                <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{tr('Active', 'सक्रिय')}</div>
              </div>
              <div>
                <div className="text-xl font-black text-primary dark:text-accent sm:text-2xl">98.4%</div>
                <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{tr('On-Time', 'समयमा')}</div>
              </div>
              <div>
                <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 sm:text-2xl">रू 84k</div>
                <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{tr('Daily Rev', 'दैनिक आय')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ForEveryoneSection onSelectRoleTab={() => navigate('/features')} />
      <div className="mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-black/15 to-transparent dark:via-white/15" />

      <section className="relative z-10 py-10 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            badge={tr('Operator Command', 'अपरेटर कमाण्ड')}
            nepaliSub="सवारी व्यवस्थापन"
            title={tr('Everything you need to run a modern fleet.', 'आधुनिक सवारी फ्लीट चलाउन चाहिने सबै उपकरण।')}
          />
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {OPERATOR_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <TiltCard key={tool.en}>
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-accent sm:mb-4 sm:h-11 sm:w-11 sm:rounded-2xl">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-secondary dark:text-white sm:text-lg">{tr(tool.en, tool.ne)}</h3>
                  <p className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 sm:mt-2 sm:text-sm">{tr(tool.descEn, tool.descNe)}</p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBandSection />
    </PublicPageShell>
  );
}
