import { ArrowRight } from 'lucide-react';
import PublicPageShell from '@/components/home/PublicPageShell';
import HowItWorksSection from '@/components/home/HowItWorksSection';
import PhonePreviewSection from '@/components/home/PhonePreviewSection';
import FaqSection from '@/components/home/FaqSection';
import CtaBandSection from '@/components/home/CtaBandSection';
import { useT } from '@/i18n';

export default function HowItWorks() {
  const { tr } = useT();

  const phases = [
    { num: '01', en: 'Search & Compare', ne: 'खोज र तुलना' },
    { num: '02', en: 'QR Board & Track', ne: 'QR बोर्डिङ र ट्र्याक' },
    { num: '03', en: 'Arrive & Pay', ne: 'गन्तव्य र भुक्तानी' },
  ];

  return (
    <PublicPageShell>
      {/* Format 2: Centered Journey Header + 3-Phase Step Strip */}
      <section className="relative overflow-hidden pt-24 pb-8 text-center sm:pt-36 sm:pb-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <span className="inline-block rounded-full border border-primary/25 bg-primary/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-primary sm:px-4 sm:py-1 sm:text-[11px]">
            {tr('Step-by-step Flow', 'चरणबद्ध प्रक्रिया')}
          </span>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-secondary dark:text-white sm:mt-4 sm:text-5xl lg:text-6xl">
            {tr('How ', 'कसरी ')}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {tr('Nepal Transit Smart', 'नेपाल ट्रान्जिट स्मार्ट')}
            </span>
            {tr(' works.', ' काम गर्छ।')}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm font-medium text-slate-600 dark:text-slate-300 sm:mt-4 sm:text-lg">
            {tr(
              'From entering your destination to live tracking, QR boarding, and destination alarms.',
              'गन्तव्य खोजदेखि लाइभ ट्र्याकिङ, QR बोर्डिङ र गन्तव्य अलार्मसम्म।',
            )}
          </p>

          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 border-y border-black/10 py-3 dark:border-white/10 sm:mt-8 sm:gap-4 sm:px-6">
            {phases.map((ph, idx) => (
              <div key={ph.num} className="flex items-center gap-2 text-xs font-extrabold sm:gap-3 sm:text-sm">
                <span className="text-primary dark:text-accent">{ph.num}</span>
                <span className="text-secondary dark:text-white">{tr(ph.en, ph.ne)}</span>
                {idx < phases.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-slate-400" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      <HowItWorksSection />
      <div className="mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-black/15 to-transparent dark:via-white/15" />
      <PhonePreviewSection />
      <FaqSection />
      <CtaBandSection />
    </PublicPageShell>
  );
}
