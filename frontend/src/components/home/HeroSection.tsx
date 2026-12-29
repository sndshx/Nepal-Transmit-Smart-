import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Mouse, Play, Search } from 'lucide-react';
import { stops } from '@/mocks/stops';
import { DEMO_ROUTE_OPTIONS, type RouteOption } from '@/mocks/homeData';
import { useT } from '@/i18n';
import { useAuth } from '@/hooks/useAuth';
import { dashboardFor } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { cn } from '@/utils/format';
import HeroFallbackSvg from './three/HeroFallbackSvg';

interface HeroSectionProps {
  onWatchHowItWorks: () => void;
}

const HERO_IMAGE_URL = 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1920&q=80';

function CountUp({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let frame = 0;
    const total = 30;
    const id = setInterval(() => {
      frame++;
      setVal(Math.round((target * frame) / total));
      if (frame >= total) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [target]);
  return (
    <span>
      {val}
      {suffix}
    </span>
  );
}

export default function HeroSection({ onWatchHowItWorks }: HeroSectionProps) {
  const { tr, lang } = useT();
  const { user } = useAuth();
  const navigate = useNavigate();
  const dark = useThemeStore((s) => s.theme === 'dark');

  const [imgError, setImgError] = useState(false);
  const [fromStop, setFromStop] = useState('Ratna Park');
  const [toStop, setToStop] = useState('Koteshwor');
  const [focusedField, setFocusedField] = useState<'from' | 'to' | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [activeTab, setActiveTab] = useState<RouteOption['id']>('best');

  const query = focusedField === 'from' ? fromStop : toStop;
  const filteredStops = stops
    .filter((s) => s.name.toLowerCase().includes(query.toLowerCase()) || s.nameNe.includes(query))
    .slice(0, 5);

  const selectedRoute = DEMO_ROUTE_OPTIONS.find((r) => r.id === activeTab) ?? DEMO_ROUTE_OPTIONS[0];

  const handleSwap = () => {
    setFromStop(toStop);
    setToStop(fromStop);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFocusedField(null);
    setShowResults(true);
  };

  const headlineWords = tr('Arrive Smarter', 'स्मार्ट तरिकाले पुग्नुहोस्').split(' ');

  return (
    <section id="hero" className="relative flex flex-col justify-center overflow-hidden pt-20 pb-8 sm:min-h-screen sm:pt-32 sm:pb-20">
      {/* Full-bleed Himalayan Photography Background */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {!imgError ? (
          <img
            src={HERO_IMAGE_URL}
            alt="Snow-capped Himalayan peaks in Nepal"
            onError={() => setImgError(true)}
            className="h-full w-full scale-105 object-cover object-center transition duration-300 dark:brightness-[0.35] dark:contrast-125"
          />
        ) : (
          <HeroFallbackSvg dark={dark} />
        )}
        <div
          className={cn(
            'absolute inset-0',
            dark
              ? 'bg-gradient-to-b from-[#03050D]/95 via-navy/85 to-navy'
              : 'bg-gradient-to-b from-paper/85 via-paper/70 to-paper',
          )}
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 text-center sm:px-6">
        <div className="mb-3 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-black/10 bg-white/75 px-3 py-1 shadow-soft backdrop-blur-md dark:border-white/15 dark:bg-white/10 sm:mb-6 sm:gap-2.5 sm:px-4 sm:py-1.5">
          <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500 sm:h-2 sm:w-2" />
          </span>
          <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-primary dark:text-accent sm:text-[11px] sm:tracking-[0.22em]">
            SMART MOBILITY PLATFORM
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-400" />
          <span className="text-[11px] font-bold text-secondary dark:text-slate-100 sm:text-xs">
            नमस्ते, स्वागत छ 🙏
          </span>
        </div>

        {/* Giant Raleway Headline (Mobile-tuned scale) */}
        <h1 className="mx-auto max-w-5xl text-[2.1rem] font-black leading-[0.98] tracking-tighter text-secondary dark:text-white sm:text-[clamp(3.5rem,9vw,8.8rem)]">
          {headlineWords.map((word, idx) => {
            const isHighlight = idx === headlineWords.length - 1;
            return (
              <motion.span
                key={`${word}-${idx}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.06 + idx * 0.08 }}
                className={cn(
                  'mr-2.5 inline-block last:mr-0 sm:mr-3',
                  isHighlight && 'text-primary dark:text-accent',
                )}
              >
                {word}
              </motion.span>
            );
          })}
        </h1>

        <p className="mt-2 text-xs font-bold tracking-wide text-primary dark:text-accent sm:mt-4 sm:text-lg">
          स्मार्ट यात्रा, सजिलो नेपाल
        </p>

        <p className="mx-auto mt-2 max-w-xl text-xs font-medium leading-relaxed text-slate-700 dark:text-slate-200 sm:mt-4 sm:max-w-2xl sm:text-lg">
          {tr(
            'One platform for smarter travel in Nepal. Compare routes, fares and seats, track your ride live and book digital tickets.',
            'नेपालमा स्मार्ट यात्राको एक प्लेटफर्म। रुट, भाडा र सिट तुलना गर्नुहोस्, सवारी लाइभ ट्र्याक गर्नुहोस् र डिजिटल टिकट बुक गर्नुहोस्।',
          )}
        </p>

        {/* Thumb-Friendly Mobile CTAs */}
        <div className="mt-4 flex flex-row items-center justify-center gap-2.5 sm:mt-8 sm:gap-4">
          <button
            type="button"
            onClick={() => navigate(user ? dashboardFor(user.role) : '/register')}
            className="min-h-[40px] rounded-full bg-primary px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_12px_32px_-8px_rgba(220,20,60,0.45)] transition hover:scale-[1.03] hover:bg-primary-600 sm:min-h-[48px] sm:px-8 sm:py-3.5 sm:text-sm"
          >
            {user ? tr('Go to Dashboard', 'ड्यासबोर्डमा जानुहोस्') : tr('Get Started', 'सुरु गर्नुहोस्')}
          </button>
          <button
            type="button"
            onClick={onWatchHowItWorks}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-black/15 bg-white/75 px-4 py-2.5 text-xs font-bold text-secondary backdrop-blur-md transition hover:bg-white dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 sm:min-h-[48px] sm:gap-2 sm:px-7 sm:py-3.5 sm:text-sm"
          >
            <Play className="h-3.5 w-3.5 fill-primary text-primary sm:h-4 sm:w-4" />
            {tr('Watch how it works', 'कसरी काम गर्छ हेर्नुहोस्')}
          </button>
        </div>

        {/* Mobile-First Search Bar (rounded-2xl stacked on mobile, pill on desktop) */}
        <form onSubmit={handleSearch} className="mx-auto mt-5 max-w-3xl text-left sm:mt-12">
          <div className="flex flex-col gap-1.5 rounded-2xl border border-black/10 bg-white/95 p-2 shadow-lift backdrop-blur-xl transition-shadow focus-within:ring-2 focus-within:ring-primary/30 dark:border-white/15 dark:bg-navy-900/95 dark:focus-within:ring-accent/40 sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:p-2">
            <div className="flex items-center gap-2 sm:flex-1 sm:border-r sm:border-black/10 sm:pr-2 dark:sm:border-white/10">
              <div className="flex-1 px-2.5 py-0.5 sm:px-4 sm:py-1">
                <label htmlFor="hero-from" className="block text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 sm:text-[10px]">
                  {tr('From', 'देखि')}
                </label>
                <input
                  id="hero-from"
                  value={fromStop}
                  onFocus={() => setFocusedField('from')}
                  onChange={(e) => setFromStop(e.target.value)}
                  placeholder="Ratna Park"
                  className="w-full bg-transparent text-xs font-bold text-secondary placeholder:text-slate-400 focus:outline-none dark:text-white sm:text-sm"
                />
              </div>

              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap stops"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/10 bg-paper text-secondary transition hover:rotate-180 dark:border-white/15 dark:bg-navy-700 dark:text-white sm:h-10 sm:w-10"
              >
                <ArrowLeftRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            </div>

            <div className="border-t border-black/5 px-2.5 py-1 dark:border-white/10 sm:flex-1 sm:border-t-0 sm:px-4 sm:py-1">
              <label htmlFor="hero-to" className="block text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 sm:text-[10px]">
                {tr('To', 'सम्म')}
              </label>
              <input
                id="hero-to"
                value={toStop}
                onFocus={() => setFocusedField('to')}
                onChange={(e) => setToStop(e.target.value)}
                placeholder="Koteshwor"
                className="w-full bg-transparent text-xs font-bold text-secondary placeholder:text-slate-400 focus:outline-none dark:text-white sm:text-sm"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-extrabold text-white transition hover:bg-primary-600 sm:min-h-[46px] sm:gap-2 sm:rounded-full sm:px-6 sm:py-3 sm:text-sm"
            >
              <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {tr('Find Best Route', 'उत्तम रुट खोज्नुहोस्')}
            </button>
          </div>

          {focusedField && filteredStops.length > 0 && (
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {filteredStops.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (focusedField === 'from') setFromStop(s.name);
                    else setToStop(s.name);
                    setFocusedField(null);
                  }}
                  className="min-h-[36px] rounded-full border border-black/10 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-secondary hover:border-primary hover:text-primary dark:border-white/15 dark:bg-navy-800 dark:text-slate-200"
                >
                  {lang === 'ne' ? s.nameNe : s.name} · {s.city}
                </button>
              ))}
            </div>
          )}

          {/* Quick-pick popular corridors */}
          {!focusedField && !showResults && (
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                {tr('Popular:', 'लोकप्रिय:')}
              </span>
              {[
                { from: 'Ratna Park', to: 'Koteshwor' },
                { from: 'Kalanki', to: 'Chabahil' },
                { from: 'Lagankhel', to: 'Maharajgunj' },
              ].map((preset) => (
                <button
                  key={`${preset.from}-${preset.to}`}
                  type="button"
                  onClick={() => {
                    setFromStop(preset.from);
                    setToStop(preset.to);
                    setShowResults(true);
                  }}
                  className="rounded-full border border-black/10 bg-white/70 px-3 py-1 font-bold text-secondary backdrop-blur-sm transition hover:border-primary/40 hover:bg-white hover:text-primary dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:border-accent/50 dark:hover:text-accent"
                >
                  {preset.from} → {preset.to}
                </button>
              ))}
            </div>
          )}

          {showResults && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-3xl border border-black/10 bg-white/95 p-5 shadow-lift backdrop-blur-xl dark:border-white/15 dark:bg-navy-800/95"
            >
              <div className="mb-4 grid grid-cols-3 gap-2 sm:flex sm:items-center sm:justify-between">
                <div className="col-span-3 grid grid-cols-3 gap-2 sm:flex">
                  {DEMO_ROUTE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setActiveTab(opt.id)}
                      className={cn(
                        'min-h-[40px] rounded-full px-3 py-1.5 text-xs font-bold transition sm:px-4',
                        activeTab === opt.id
                          ? 'bg-secondary text-white shadow-sm dark:bg-accent dark:text-navy'
                          : 'bg-black/5 text-secondary hover:bg-black/10 dark:bg-white/10 dark:text-slate-200',
                      )}
                    >
                      {tr(opt.labelEn, opt.labelNe)}
                    </button>
                  ))}
                </div>
                <span className="col-span-3 text-center text-xs font-bold text-slate-600 dark:text-slate-300 sm:text-right">
                  {fromStop} → {toStop}
                </span>
              </div>

              <div className="flex flex-col justify-between gap-4 border-t border-black/10 pt-4 dark:border-white/10 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-primary dark:text-accent">{selectedRoute.routeName}</span>
                  </div>
                  <div className="mt-0.5 text-lg font-extrabold text-secondary dark:text-white">
                    {tr(selectedRoute.vehicleEn, selectedRoute.vehicleNe)}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 text-sm sm:gap-6">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-slate-500">{tr('Fare', 'भाडा')}</div>
                    <div className="text-lg font-black tabular-nums text-primary">रू {selectedRoute.fareNpr}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-slate-500">{tr('ETA', 'आगमन')}</div>
                    <div className="font-bold tabular-nums text-secondary dark:text-white">{selectedRoute.etaMin}m · {selectedRoute.durationMin}m</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-slate-500">{tr('Seats', 'सिट')}</div>
                    <div className="font-bold tabular-nums text-emerald-600 dark:text-emerald-400">{selectedRoute.seatsLeft}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(user?.role === 'passenger' ? '/app/search' : '/login?role=passenger')}
                    className="min-h-[42px] rounded-full bg-primary px-5 py-2 text-xs font-extrabold text-white shadow-md transition hover:scale-[1.03] hover:bg-primary-600"
                  >
                    {tr('Book', 'बुक')}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </form>

        {/* Open Typographic Stats Row */}
        <div className="mx-auto mt-6 grid max-w-3xl grid-cols-4 divide-x divide-black/10 dark:divide-white/15 sm:mt-14">
          {[
            { val: 77, suffix: '+', labelEn: 'Features', labelNe: 'सुविधाहरू' },
            { val: 4, suffix: '', labelEn: 'Roles', labelNe: 'भूमिकाहरू' },
            { val: 100, suffix: '%', labelEn: 'Live', labelNe: 'लाइभ' },
            { val: 24, suffix: '/7', labelEn: 'AI', labelNe: 'AI' },
          ].map((st) => (
            <div key={st.labelEn} className="px-1.5 py-1.5 sm:px-4 sm:py-2">
              <div className="text-lg font-black tabular-nums text-secondary dark:text-white sm:text-3xl">
                <CountUp target={st.val} suffix={st.suffix} />
              </div>
              <div className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-primary dark:text-accent sm:mt-1 sm:text-[11px] sm:tracking-widest">
                {tr(st.labelEn, st.labelNe)}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 hidden flex-col items-center gap-1.5 text-slate-600 dark:text-slate-300 sm:mt-12 sm:flex">
          <Mouse className="h-5 w-5 animate-bounce" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">{tr('Scroll to explore', 'स्क्रोल गर्नुहोस्')}</span>
        </div>
      </div>
    </section>
  );
}
