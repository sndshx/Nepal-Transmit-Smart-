import PublicPageShell from '@/components/home/PublicPageShell';
import BusinessModelSection from '@/components/home/BusinessModelSection';
import ServingNepalSection from '@/components/home/ServingNepalSection';
import TechStackSection from '@/components/home/TechStackSection';
import CtaBandSection from '@/components/home/CtaBandSection';
import { useT } from '@/i18n';

export default function Business() {
  const { tr } = useT();

  const pillars = [
    { tag: '01', en: 'Free for Passengers', ne: 'यात्रुका लागि निःशुल्क', descEn: 'Zero cost for commuters to search, compare & track.', descNe: 'यात्रुलाई रुट खोज्न र ट्र्याक गर्न पूर्ण निःशुल्क।' },
    { tag: '02', en: 'Operator SaaS', ne: 'अपरेटर SaaS', descEn: 'Transparent fleet subscription & QR settlement.', descNe: 'पारदर्शी फ्लीट सफ्टवेयर र डिजिटल टिकट कमिसन।' },
    { tag: '03', en: 'Open Transit API', ne: 'खुला ट्रान्जिट API', descEn: 'City-wide GTFS & real-time telemetry feeds.', descNe: 'शहरव्यापी रुट डाटा र लाइभ टेलिमेट्री सेवा।' },
  ];

  return (
    <PublicPageShell showFooter={false}>
      {/* Format 4: Wide Economics Matrix Header */}
      <section className="relative overflow-hidden pt-24 pb-8 sm:pt-36 sm:pb-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full border border-primary/25 bg-primary/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-primary sm:px-4 sm:py-1 sm:text-[11px]">
              {tr('Business & Expansion', 'व्यवसाय र विस्तार')}
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-secondary dark:text-white sm:mt-4 sm:text-5xl lg:text-6xl">
              {tr('Sustainable ', 'दिगो र ')}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                {tr('Transit Economics.', 'स्केलेबल व्यापार मोडेल।')}
              </span>
            </h1>
            <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-4 sm:text-lg">
              {tr(
                'Free for passengers at launch, with transparent operator SaaS, digital ticketing commissions, and nationwide city rollouts.',
                'सुरुवातमा यात्रुका लागि निःशुल्क, र अपरेटर SaaS तथा डिजिटल टिकट कमिसनमा आधारित दिगो मोडेल।',
              )}
            </p>
          </div>

          <div className="mt-6 grid divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10 sm:mt-10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {pillars.map((pl) => (
              <div key={pl.tag} className="py-4 sm:px-6 sm:py-5 sm:first:pl-0">
                <span className="text-[11px] font-black tracking-widest text-primary dark:text-accent">{pl.tag}</span>
                <h2 className="mt-1 text-base font-extrabold text-secondary dark:text-white sm:text-lg">{tr(pl.en, pl.ne)}</h2>
                <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">{tr(pl.descEn, pl.descNe)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <BusinessModelSection />
      <div className="mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-black/15 to-transparent dark:via-white/15" />
      <ServingNepalSection />
      <TechStackSection />
      <CtaBandSection />
    </PublicPageShell>
  );
}
