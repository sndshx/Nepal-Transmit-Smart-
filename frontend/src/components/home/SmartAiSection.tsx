import { lazy, useEffect, useState } from 'react';
import { Bot, BrainCircuit, Sparkles } from 'lucide-react';
import { DEMO_ROUTE_OPTIONS } from '@/mocks/homeData';
import { useT } from '@/i18n';
import SectionHeading from './SectionHeading';
import { SceneWrapper } from './three/SceneGuard';

const AiParticles3D = lazy(() => import('./three/AiParticles3D'));

const CORE_AI = [
  ['AI Route Recommendation', 'AI रुट सिफारिस'],
  ['Traffic and Delay Detection', 'ट्राफिक र ढिलाइ पहिचान'],
  ['Alternative Route Suggestion', 'वैकल्पिक रुट सुझाव'],
  ['Smart Journey Score', 'स्मार्ट यात्रा स्कोर'],
  ['Personalized Travel Recommendation', 'व्यक्तिगत यात्रा सिफारिस'],
];

const ADV_AI = [
  ['Demand Prediction', 'माग पूर्वानुमान'],
  ['Smart ETA Engine', 'स्मार्ट ETA इन्जिन'],
  ['AI Travel Assistant', 'AI यात्रा सहायक'],
  ['Route Optimisation', 'रुट अप्टिमाइजेसन'],
  ['Fraud and Anomaly Detection', 'ठगी र असामान्यता पहिचान'],
];

export default function SmartAiSection() {
  const { tr } = useT();
  const [typedLen, setTypedLen] = useState(0);
  const reply = tr(
    'Best option: Sajha Electric Bus via Tinkune — रू 35, 24 min, 11 seats available, ETA 3 min.',
    'उत्तम विकल्प: तिनकुने हुँदै साझा इलेक्ट्रिक बस — रू ३५, २४ मिनेट, ११ सिट खाली, ३ मिनेटमा आइपुग्छ।',
  );

  useEffect(() => {
    setTypedLen(0);
    const id = setInterval(() => {
      setTypedLen((prev) => (prev < reply.length ? prev + 1 : prev));
    }, 28);
    return () => clearInterval(id);
  }, [reply]);

  return (
    <section id="smart-ai" className="relative z-10 overflow-hidden bg-gradient-to-b from-secondary-700 via-navy to-navy py-24 text-white">
      {/* Neural Particle Background */}
      <div className="pointer-events-none absolute inset-0 opacity-65">
        <SceneWrapper className="h-full w-full" fallback={<div className="h-full w-full bg-navy" />}>
          <AiParticles3D />
        </SceneWrapper>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge={tr('Smart AI Engine', 'स्मार्ट AI इन्जिन')}
          nepaliSub="स्मार्ट AI सुविधाहरू"
          title={tr('Intelligence that learns Nepal’s roads.', 'नेपालको सडक बुझ्ने स्मार्ट AI।')}
          description={tr(
            'From live Ring Road congestion to festival demand spikes, our AI computes your Smart Journey Score.',
            'रिङरोडको जामदेखि चाडपर्वको चापसम्म बुझेर AI ले उत्तम यात्रा स्कोर दिन्छ।',
          )}
          lightText
        />

        {/* Two Columns: Core AI + Advanced AI */}
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { title: tr('Core AI', 'मुख्य AI'), items: CORE_AI, badge: 'REAL-TIME' },
            { title: tr('Advanced AI', 'उन्नत AI'), items: ADV_AI, badge: 'PREDICTIVE' },
          ].map((col) => (
            <div key={col.title} className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-xl font-extrabold">
                  <BrainCircuit className="h-5 w-5 text-accent" />
                  {col.title}
                </h3>
                <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold tracking-widest text-accent">
                  {col.badge}
                </span>
              </div>
              <ul className="space-y-3">
                {col.items.map(([en, ne]) => (
                  <li key={en} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-navy/50 px-4 py-3 text-sm font-semibold">
                    <Sparkles className="h-4 w-4 shrink-0 text-accent" />
                    <span>{tr(en, ne)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Interactive Smart Journey Score + Mini Chatbot */}
        <div className="mt-8 grid gap-6 lg:grid-cols-5">
          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl lg:col-span-3">
            <h4 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-accent">
              {tr('Smart Journey Score Demo (0–100)', 'स्मार्ट यात्रा स्कोर डेमो (०–१००)')}
            </h4>
            <div className="grid gap-4 sm:grid-cols-3">
              {DEMO_ROUTE_OPTIONS.map((r) => {
                const dash = 176;
                const offset = dash - (dash * r.score) / 100;
                return (
                  <div key={r.id} className="rounded-2xl border border-white/15 bg-navy/70 p-4 text-center">
                    <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
                      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="6" />
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          fill="none"
                          stroke={r.color}
                          strokeWidth="6"
                          strokeDasharray={dash}
                          strokeDashoffset={offset}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute text-lg font-black">{r.score}</span>
                    </div>
                    <div className="mt-2 text-xs font-extrabold uppercase tracking-wider text-accent">
                      {tr(r.labelEn, r.labelNe)}
                    </div>
                    <div className="mt-0.5 text-sm font-bold">{tr(r.vehicleEn, r.vehicleNe)}</div>
                    <div className="mt-1 text-xs text-slate-300">रू {r.fareNpr} · {r.durationMin}m</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl lg:col-span-2">
            <div>
              <div className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-accent">
                <Bot className="h-4 w-4" />
                {tr('AI Travel Assistant', 'AI यात्रा सहायक')}
              </div>
              <div className="space-y-3 text-sm">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 font-semibold">
                  “Kalanki bata Koteshwor kati lagcha?”
                </div>
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-white/15 bg-navy/80 px-4 py-3 font-medium text-slate-100">
                  {reply.slice(0, typedLen)}
                  <span className="ml-0.5 inline-block h-4 w-1 animate-pulse bg-accent align-middle" />
                </div>
              </div>
            </div>
            <div className="mt-4 text-[11px] font-semibold text-slate-300">
              {tr('Supports Romanized Nepali, Devanagari & English', 'रोमन नेपाली, देवनागरी र अंग्रेजी समर्थन')}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
