import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Clock, DollarSign, MapPin, ShieldAlert, Ticket, Users } from 'lucide-react';
import { useT } from '@/i18n';
import { useThemeStore } from '@/store/themeStore';
import HeroFallbackSvg from './three/HeroFallbackSvg';

const COMMUTE_IMAGE_URL = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80';

const PROBLEMS = [
  { icon: MapPin, titleEn: 'Route Uncertainty', titleNe: 'रुट अनिश्चितता', descEn: 'No clear map of which micro-bus or tempo connects your stops.', descNe: 'कुन माइक्रो वा टेम्पो कहाँ जान्छ भन्ने स्पष्ट जानकारी नहुनु।' },
  { icon: DollarSign, titleEn: 'Unclear Fare', titleNe: 'अस्पष्ट भाडा', descEn: 'Passengers guess NPR fares or argue over exact change.', descNe: 'भाडा दर थाहा नहुँदा यात्रु र चालकबीच अलमल।' },
  { icon: Users, titleEn: 'Seat Availability', titleNe: 'सिट उपलब्धता', descEn: 'Waiting at stops only to watch crowded buses pass by.', descNe: 'बिसौनीमा कुर्दाकुर्दै भरिएको बस मात्र आउनु।' },
  { icon: Ticket, titleEn: 'No Fixed Schedule', titleNe: 'निश्चित समय नहुनु', descEn: 'Unpredictable departures across valleys and hill highways.', descNe: 'उपत्यका र पहाडी राजमार्गमा समयतालिकाको अभाव।' },
  { icon: Clock, titleEn: 'Unknown Arrival Time', titleNe: 'आगमन समय अज्ञात', descEn: 'Zero live ETA when commuting to work or college.', descNe: 'कार्यालय वा कलेज जाँदा गाडी आउने समय थाहा नहुनु।' },
  { icon: ShieldAlert, titleEn: 'Traffic & Delays', titleNe: 'जाम र ढिलाइ', descEn: 'Sudden choke points at Kalanki or Koteshwor with no alerts.', descNe: 'कलंकी र कोटेश्वरको जामबारे पूर्व सूचना नहुनु।' },
];

export default function ProblemSection() {
  const { tr } = useT();
  const dark = useThemeStore((s) => s.theme === 'dark');
  const [imgError, setImgError] = useState(false);

  const results = [
    tr('Wasted time', 'समयको बर्बादी'),
    tr('Travel confusion', 'यात्रामा अन्योल'),
    tr('Unexpected delays', 'अप्रत्याशित ढिलाइ'),
    tr('Higher travel cost', 'बढी यात्रा खर्च'),
  ];

  return (
    <section id="problem" className="relative z-10 bg-paper py-8 dark:bg-navy sm:py-24">
      <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 sm:gap-14 sm:px-6 lg:grid-cols-12">
        {/* Left Sticky Editorial Column + Image */}
        <div className="lg:sticky lg:top-28 lg:col-span-5">
          <div className="mb-2 flex items-center gap-2 sm:mb-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary sm:text-[11px]">
              {tr('The Problem', 'समस्या')}
            </span>
            <span className="text-[11px] font-bold text-amber-700 dark:text-accent sm:text-xs">· समस्या</span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-secondary dark:text-white sm:text-4xl lg:text-5xl">
            {tr('Getting around by public transport in Nepal ', 'नेपालमा सार्वजनिक यातायातमा यात्रा गर्नु ')}
            <span className="text-primary">{tr('means guessing.', 'अनुमान गर्नु हो।')}</span>
          </h2>
          <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-4 sm:text-base">
            {tr(
              'Millions of daily commuters navigate buses, micro-buses and Safa tempos without live visibility.',
              'लाखौं यात्रुहरू दैनिक बिना लाइभ जानकारी बस, माइक्रो र सफा टेम्पोमा यात्रा गर्न बाध्य छन्।',
            )}
          </p>

          {/* Editorial Photo */}
          <div className="relative mt-4 aspect-[16/9] overflow-hidden rounded-2xl border border-black/10 shadow-lift dark:border-white/10 sm:mt-8 sm:aspect-[4/3] sm:rounded-3xl">
            {!imgError ? (
              <img
                src={COMMUTE_IMAGE_URL}
                alt="Public transit bus commute"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition duration-500 hover:scale-105 dark:brightness-75 dark:contrast-110"
              />
            ) : (
              <HeroFallbackSvg dark={dark} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/15 bg-navy/70 px-3 py-2 text-[10px] font-bold text-white backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-4 sm:gap-2 sm:rounded-2xl sm:px-4 sm:py-2.5 sm:text-xs">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-accent sm:h-4 sm:w-4" />
              <span>{results.join(' · ')}</span>
            </div>
          </div>
        </div>

        {/* Right Open Editorial List (Box-Free) */}
        <div className="divide-y divide-black/10 border-t border-black/10 dark:divide-white/10 dark:border-white/10 lg:col-span-7">
          {PROBLEMS.map((p, idx) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.titleEn}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="group flex items-start gap-3 py-3.5 transition-colors hover:bg-black/[0.015] dark:hover:bg-white/[0.02] sm:gap-5 sm:px-3 sm:py-6"
              >
                <span className="mt-1 text-[11px] font-black tracking-widest text-primary/70 dark:text-accent/70 sm:text-xs">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white dark:bg-primary/20 dark:text-accent dark:group-hover:bg-accent dark:group-hover:text-navy sm:h-10 sm:w-10">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-secondary dark:text-white sm:text-xl">{tr(p.titleEn, p.titleNe)}</h3>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-1.5 sm:text-sm">
                    {tr(p.descEn, p.descNe)}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
