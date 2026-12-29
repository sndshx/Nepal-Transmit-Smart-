import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import DhakaStrip from '@/components/nepal/DhakaStrip';
import VehicleIcon from '@/components/nepal/VehicleIcon';
import { useT } from '@/i18n';

interface AuthShellProps {
  title: string;
  subtitleNe: string;
  subtitleEn: string;
  children: ReactNode;
}

export default function AuthShell({ title, subtitleNe, subtitleEn, children }: AuthShellProps) {
  const { tr } = useT();
  const reduced = useReducedMotion();

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="card overflow-hidden p-0 shadow-lift"
      >
        <DhakaStrip height={10} />
        <div className="grid lg:grid-cols-5">
          {/* Himalayan & Dhaka decorative panel */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-secondary via-navy to-primary-800 p-6 text-white sm:p-8 lg:col-span-2">
            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="Nepal Transit Smart" className="h-11 w-11 rounded-full object-contain shadow-md" />
                <div>
                  <span className="block text-xs font-bold uppercase tracking-widest text-accent">
                    {tr('Nepal Transit Smart', 'नेपाल ट्रान्जिट स्मार्ट')}
                  </span>
                  <span className="text-sm font-semibold text-slate-200">
                    {tr('Smart Public Mobility', 'स्मार्ट सार्वजनिक यातायात')}
                  </span>
                </div>
              </div>

              <h2 className="mt-6 text-2xl font-extrabold leading-snug">
                {tr('Every route, live in your pocket.', 'हरेक रुट, अब तपाईंको खल्तीमा।')}
              </h2>
              <p className="mt-2 text-sm text-slate-200">
                {tr(
                  'Track buses, micro-buses & Safa tempos across Kathmandu, Pokhara, Itahari & Dharan with transparent NPR fares.',
                  'काठमाडौँ, पोखरा, इटहरी र धरानमा बस, माइक्रोबस र सफा टेम्पोको प्रत्यक्ष ट्र्याकिङ र पारदर्शी भाडा।'
                )}
              </p>
            </div>

            <div className="relative z-10 mt-8 flex items-end justify-between gap-2 rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
              <VehicleIcon type="microbus" className="h-10 w-auto" />
              <VehicleIcon type="tempo" className="h-10 w-auto" />
              <VehicleIcon type="bus" className="h-10 w-auto" />
            </div>

            {/* Subtle Himalayan ridge */}
            <svg
              aria-hidden
              viewBox="0 0 400 90"
              className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-20"
              preserveAspectRatio="none"
            >
              <path d="M0 90 L0 58 L55 24 L115 54 L185 14 L250 48 L325 18 L400 52 L400 90 Z" fill="#FFFFFF" />
            </svg>
          </div>

          {/* Form panel */}
          <div className="p-6 sm:p-10 lg:col-span-3">
            <div className="mb-6">
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">{title}</h1>
              <p className="mt-1 text-xs font-semibold tracking-wide text-primary dark:text-accent">{subtitleNe}</p>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{subtitleEn}</p>
            </div>
            {children}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
