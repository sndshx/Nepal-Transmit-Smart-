import {
  AlertTriangle,
  Armchair,
  BadgeDollarSign,
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Navigation,
  Sparkles,
  Timer,
  TrafficCone,
  Wallet,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import SectionHeader from './SectionHeader';
import VehicleIcon from '@/components/nepal/VehicleIcon';
import PagodaCorner from '@/components/nepal/PagodaCorner';
import { useT } from '@/i18n';

/** Sections 2 & 3: The Problem (समस्या) and Our Solution (समाधान). */
export default function ProblemSolutionSection() {
  const { tr } = useT();
  const reduced = useReducedMotion();

  const problems = [
    {
      icon: Compass,
      title: tr('Route Confusion', 'रुटको अन्योल'),
      desc: tr(
        'Unclear microbus and bus routes force riders to ask around at crowded junctions.',
        'कुन गाडी कहाँ जान्छ भन्ने स्पष्ट जानकारी नहुँदा यात्रु अलमलमा पर्छन्।',
      ),
    },
    {
      icon: BadgeDollarSign,
      title: tr('Fare Disputes', 'भाडा विवाद'),
      desc: tr(
        'Inconsistent cash fares and missing change lead to daily friction with conductors.',
        'तोकिएको भाडादर नदेखिने र खुद्रा पैसाको समस्याले दैनिक विवाद हुन्छ।',
      ),
    },
    {
      icon: Armchair,
      title: tr('Unknown Seat Availability', 'सिट उपलब्धताको कमी'),
      desc: tr(
        'No way to know if an approaching micro or bus is packed before it arrives.',
        'आउँदै गरेको गाडीमा सिट खाली छ कि छैन भन्ने पूर्वजानकारी हुँदैन।',
      ),
    },
    {
      icon: CalendarClock,
      title: tr('Irregular Schedules', 'अनिश्चित समयतालिका'),
      desc: tr(
        'Early morning and late evening departures are unpredictable across operators.',
        'बिहान र साँझको समयमा गाडी छुट्ने समय निश्चित हुँदैन।',
      ),
    },
    {
      icon: Timer,
      title: tr('No Arrival Time', 'आगमन समय अज्ञात'),
      desc: tr(
        'Commuters wait endlessly in dust or rain without knowing how far away a bus is.',
        'गाडी कति मिनेटमा आइपुग्छ भन्ने थाहा नहुँदा स्टपमै लामो समय कुर्नुपर्छ।',
      ),
    },
    {
      icon: TrafficCone,
      title: tr('Traffic & Bottlenecks', 'ट्राफिक जाम'),
      desc: tr(
        'Chokepoints like Koteshwor, Kalanki, and Chabahil cause sudden unannounced delays.',
        'कोटेश्वर, कलंकी र चाबहिल जस्ता चोकमा जामले अचानक ढिलाइ हुन्छ।',
      ),
    },
  ];

  const solutions = [
    {
      icon: Sparkles,
      badge: tr('Best', 'उत्तम'),
      title: tr('Best Overall Option', 'सर्वोत्तम विकल्प'),
      desc: tr('Balanced by AI Smart Journey Score across time, fare, crowd, and delay.', 'समय, भाडा, भीड र ढिलाइको सन्तुलित एआई स्कोर।'),
    },
    {
      icon: Wallet,
      badge: tr('Cheapest', 'सस्तो'),
      title: tr('Cheapest Route', 'सबैभन्दा सस्तो'),
      desc: tr('Transparent government-aligned NPR fares with student & senior discounts.', 'विद्यार्थी र ज्येष्ठ नागरिक छुटसहित पारदर्शी भाडा।'),
    },
    {
      icon: Clock,
      badge: tr('Fastest', 'छिटो'),
      title: tr('Fastest Arrival', 'सबैभन्दा छिटो'),
      desc: tr('Traffic-aware routing to beat valley chokepoints and save daily minutes.', 'ट्राफिक अनुसार छिटो पुग्ने स्मार्ट रुट।'),
    },
    {
      icon: Timer,
      title: tr('Estimated Arrival (ETA)', 'अनुमानित आगमन समय'),
      desc: tr('Live stop-by-stop countdowns updated from real vehicle speeds.', 'सवारीको गति अनुसार वास्तविक समयको काउन्टडाउन।'),
    },
    {
      icon: BadgeDollarSign,
      title: tr('Upfront Fare Info', 'पूर्व भाडा जानकारी'),
      desc: tr('Exact NPR fare shown before boarding; pay via Wallet, eSewa, or Khalti.', 'चढ्नुअघि नै भाडा थाहा पाउनुहोस् र डिजिटल भुक्तानी गर्नुहोस्।'),
    },
    {
      icon: Navigation,
      title: tr('Live Vehicle Location', 'लाइभ सवारी स्थान'),
      desc: tr('Watch your microbus, Safa tempo, or big bus move on OpenStreetMap.', 'नक्सामा आफ्नो गाडीको लाइभ लोकेसन हेर्नुहोस्।'),
    },
    {
      icon: Armchair,
      title: tr('Real-Time Seat Availability', 'प्रत्यक्ष सिट उपलब्धता'),
      desc: tr('See Low / Medium / High crowd badges and reserve seats in advance.', 'कम, मध्यम वा धेरै भीड र सिट बुकिङ सुविधा।'),
    },
  ];

  return (
    <>
      {/* 2) Problem */}
      <section id="problem" className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <SectionHeader
          eyebrow={tr('Daily Commute Reality', 'दैनिक यात्राको यथार्थ')}
          title={tr('Why Public Transit Feels Hard', 'सार्वजनिक यातायात किन कठिन छ?')}
          subtitleNe="समस्या · The Problem"
          description={tr(
            'Millions of Nepalis rely on buses, micros, and tempos every day—yet basic trip information is still missing at the stop.',
            'लाखौँ नेपाली दैनिक बस, माइक्रो र टेम्पोमा यात्रा गर्छन्, तर आधारभूत जानकारी अझै उपलब्ध छैन।',
          )}
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {problems.map((p, idx) => (
            <motion.div
              key={p.title}
              initial={reduced ? undefined : { opacity: 0, y: 16 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="card group relative overflow-hidden p-6 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-danger/10 text-danger dark:bg-red-500/15 dark:text-red-400">
                  <p.icon className="h-5 w-5" />
                </div>
                <AlertTriangle className="h-4 w-4 text-slate-300 transition group-hover:text-warning dark:text-slate-600" />
              </div>
              <h3 className="mt-4 text-base font-extrabold text-slate-900 dark:text-white">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3) Solution */}
      <section id="solution" className="relative mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <div className="card relative overflow-hidden p-6 sm:p-10">
          <PagodaCorner position="tl" className="absolute left-0 top-0 h-20 w-20" />
          <PagodaCorner position="br" className="absolute bottom-0 right-0 h-20 w-20" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeader
              align="left"
              eyebrow={tr('The Smart Shift', 'स्मार्ट समाधान')}
              title={tr('One Unified Transit Experience', 'एउटै एकीकृत यात्रा अनुभव')}
              subtitleNe="समाधान · Our Solution"
              description={tr(
                'Compare Best, Cheapest, and Fastest rides instantly—backed by live GPS, transparent fares, and verified local fleets.',
                'उत्तम, सस्तो र छिटो विकल्प तुरुन्तै तुलना गर्नुहोस् — लाइभ जीपीएस र प्रमाणित सवारी साधनसहित।',
              )}
            />
            <div className="flex items-center gap-3 rounded-2xl border border-black/5 bg-paper px-4 py-3 dark:border-white/10 dark:bg-navy-700">
              <VehicleIcon type="microbus" className="h-10 w-auto" />
              <VehicleIcon type="tempo" className="h-10 w-auto" />
              <VehicleIcon type="bus" className="h-10 w-auto" />
            </div>
          </div>

          <div className="relative z-10 mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {solutions.map((s, idx) => (
              <motion.div
                key={s.title}
                initial={reduced ? undefined : { opacity: 0, y: 14 }}
                whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="rounded-2xl border border-black/5 bg-slate-50/90 p-5 transition hover:border-primary/30 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-accent/15 dark:text-accent">
                    <s.icon className="h-5 w-5" />
                  </div>
                  {s.badge ? (
                    <span className="rounded-full bg-secondary/10 px-2.5 py-0.5 text-[11px] font-extrabold text-secondary dark:bg-blue-400/15 dark:text-blue-300">
                      {s.badge}
                    </span>
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  )}
                </div>
                <h3 className="mt-3.5 text-sm font-extrabold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{s.desc}</p>
              </motion.div>
            ))}
            {/* 8th visual card with MapPin + Truck-art Bus */}
            <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-primary to-secondary p-5 text-white shadow-soft">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                  <MapPin className="h-3.5 w-3.5" />
                  {tr('Built for Nepal', 'नेपालकै लागि निर्मित')}
                </div>
                <h3 className="mt-2 text-base font-extrabold">
                  {tr('Micro, Safa Tempo & Big Bus', 'माइक्रो, सफा टेम्पो र बस')}
                </h3>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <VehicleIcon type="bus" className="h-12 w-auto drop-shadow" />
                <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold">GPS + QR</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
