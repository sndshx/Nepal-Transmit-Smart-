import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, QrCode, Search, Smartphone, Wallet } from 'lucide-react';
import { useT } from '@/i18n';
import { toast } from '@/store/notificationStore';
import { cn } from '@/utils/format';
import SectionHeading from './SectionHeading';

export default function PhonePreviewSection() {
  const { tr } = useT();
  const [screen, setScreen] = useState<'search' | 'track' | 'ticket'>('search');

  const screens = [
    { id: 'search' as const, labelEn: '1. Route Search', labelNe: '१. रुट खोज', icon: Search },
    { id: 'track' as const, labelEn: '2. Live Map', labelNe: '२. लाइभ नक्सा', icon: MapPin },
    { id: 'ticket' as const, labelEn: '3. QR Ticket', labelNe: '३. QR टिकट', icon: QrCode },
  ];

  const rotateY = screen === 'search' ? -14 : screen === 'track' ? 0 : 14;

  return (
    <section className="relative z-10 py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionHeading
            align="left"
            badge={tr('Mobile App', 'मोबाइल एप')}
            nepaliSub="मोबाइल एप पूर्वावलोकन"
            title={tr('Your pocket transit companion.', 'तपाईंको खल्तीमै स्मार्ट यातायात साथी।')}
            description={tr(
              'Switch screens to preview instant route comparison, OpenStreetMap live tracking, and eSewa / Khalti QR boarding.',
              'रुट तुलना, OpenStreetMap लाइभ ट्र्याकिङ र eSewa / Khalti QR बोर्डिङ हेर्नुहोस्।',
            )}
          />

          <div className="flex flex-wrap gap-2">
            {screens.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScreen(s.id)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition',
                    screen === s.id
                      ? 'bg-primary text-white shadow-md'
                      : 'border border-black/10 bg-white/75 text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-200',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tr(s.labelEn, s.labelNe)}
                </button>
              );
            })}
          </div>

          {/* eSewa / Khalti & Store Badges */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              <Wallet className="h-4 w-4" />
              eSewa &amp; Khalti Ready
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            {['Google Play', 'App Store'].map((store) => (
              <button
                key={store}
                type="button"
                onClick={() => toast.info(tr('Coming soon', 'छिट्टै आउँदैछ'), `${store} — ${tr('Download coming soon', 'डाउनलोड छिट्टै उपलब्ध हुनेछ')}`)}
                className="inline-flex items-center gap-2.5 rounded-2xl border border-black/15 bg-slate-900 px-5 py-3 text-left text-white shadow-md transition hover:scale-[1.02] dark:border-white/20"
              >
                <Smartphone className="h-5 w-5 text-accent" />
                <span>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-300">
                    {tr('Download coming soon', 'छिट्टै आउँदैछ')}
                  </span>
                  <span className="text-sm font-extrabold">{store}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 3D Tilted Phone Mockup */}
        <div className="flex justify-center">
          <motion.div
            animate={{ rotateY, rotateX: 6 }}
            transition={{ type: 'spring', stiffness: 120, damping: 16 }}
            style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
            className="relative h-[500px] w-[265px] rounded-[42px] border-[6px] border-slate-900 bg-navy p-3 text-white shadow-[0_30px_70px_-15px_rgba(0,0,0,0.45)] dark:border-slate-700"
          >
            <div className="mx-auto mb-3 h-4 w-24 rounded-full bg-slate-800" />
            <div className="h-[440px] overflow-hidden rounded-[28px] bg-gradient-to-b from-navy-800 to-navy p-4">
              {screen === 'search' && (
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-widest text-accent">Smart Search</div>
                  <div className="rounded-2xl bg-white/10 p-3 text-xs">Ratna Park → Koteshwor</div>
                  <div className="rounded-2xl border border-primary/50 bg-primary/20 p-3">
                    <div className="text-xs font-extrabold">Sajha Electric Bus</div>
                    <div className="mt-1 text-lg font-black">रू 35 · 24 min</div>
                    <div className="text-[11px] text-emerald-300">11 seats left · Score 94</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3">
                    <div className="text-xs font-extrabold">Green Safa Tempo</div>
                    <div className="mt-1 text-base font-black">रू 20 · 32 min</div>
                  </div>
                </div>
              )}
              {screen === 'track' && (
                <div className="flex h-full flex-col justify-between">
                  <div className="text-xs font-bold uppercase tracking-widest text-accent">Live Tracking</div>
                  <div className="relative my-3 flex-1 overflow-hidden rounded-2xl border border-white/15 bg-slate-900 p-3">
                    <svg viewBox="0 0 200 220" className="h-full w-full">
                      <path d="M20,180 Q90,120 110,95 T180,35" stroke="#F4A300" strokeWidth="4" fill="none" strokeDasharray="6 6" />
                      <circle cx="20" cy="180" r="6" fill="#10B981" />
                      <circle cx="110" cy="95" r="8" fill="#DC143C" />
                      <circle cx="180" cy="35" r="6" fill="#3B82F6" />
                    </svg>
                    <div className="absolute bottom-2 left-2 rounded-xl bg-navy/90 px-2.5 py-1 text-[10px] font-bold">
                      Ba 4 Kha 2210 · 3 min away
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3 text-xs font-semibold">Next stop: Tinkune Chowk</div>
                </div>
              )}
              {screen === 'ticket' && (
                <div className="flex h-full flex-col items-center justify-between text-center">
                  <div className="text-xs font-bold uppercase tracking-widest text-accent">QR Boarding Pass</div>
                  <div className="rounded-2xl bg-white p-4 text-slate-900">
                    <QrCode className="h-28 w-28" />
                  </div>
                  <div className="w-full rounded-2xl bg-white/10 p-3 text-xs">
                    <div className="font-extrabold">Ratna Park → Koteshwor</div>
                    <div className="mt-1 text-emerald-300">Paid via eSewa · रू 35</div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
