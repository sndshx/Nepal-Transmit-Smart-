import { Clock, Headphones, MapPin } from 'lucide-react';
import PublicPageShell from '@/components/home/PublicPageShell';
import ContactSection from '@/components/home/ContactSection';
import FaqSection from '@/components/home/FaqSection';
import { useT } from '@/i18n';

export default function Contact() {
  const { tr } = useT();

  const channels = [
    { icon: MapPin, en: 'Kathmandu HQ', ne: 'काठमाडौँ कार्यालय' },
    { icon: Clock, en: '24h Fleet Onboarding', ne: '२४ घण्टामा फ्लीट दर्ता' },
    { icon: Headphones, en: 'Direct Partner Desk', ne: 'सिधा साझेदार सहायता' },
  ];

  return (
    <PublicPageShell>
      {/* Format 5: Compact Left-Aligned Desk Header + Quick Channels */}
      <section className="relative overflow-hidden pt-24 pb-4 sm:pt-36 sm:pb-6">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-primary/25 bg-primary/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-primary sm:px-4 sm:py-1 sm:text-[11px]">
              {tr('Contact Us', 'सम्पर्क गर्नुहोस्')}
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-secondary dark:text-white sm:mt-4 sm:text-5xl">
              {tr('Talk to our ', 'हाम्रो टिमसँग ')}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                {tr('Kathmandu team.', 'सम्पर्क गर्नुहोस्।')}
              </span>
            </h1>
            <p className="mt-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 sm:mt-3 sm:text-base">
              {tr(
                'Have questions about onboarding your fleet, API access, or city partnerships? Send us a message.',
                'आफ्नो सवारी फ्लीट दर्ता, API वा सहकार्यबारे प्रश्न छ? हामीलाई सन्देश पठाउनुहोस्।',
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-3">
            {channels.map((c) => {
              const Icon = c.icon;
              return (
                <span
                  key={c.en}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-secondary dark:border-white/10 dark:bg-white/5 dark:text-slate-200 sm:text-xs"
                >
                  <Icon className="h-3.5 w-3.5 text-primary dark:text-accent" />
                  {tr(c.en, c.ne)}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      <ContactSection />
      <div className="mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-black/15 to-transparent dark:via-white/15" />
      <FaqSection />
    </PublicPageShell>
  );
}
