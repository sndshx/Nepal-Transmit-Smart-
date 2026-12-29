import { BellRing, BrainCircuit, Database, Lock, Radio, Smartphone } from 'lucide-react';
import { useT } from '@/i18n';
import SectionHeading from './SectionHeading';
import TiltCard from './TiltCard';

const STACK = [
  { icon: Smartphone, titleEn: 'Client Apps', titleNe: 'क्लाइन्ट एप', sub: 'React Native + React', descEn: 'Fast, responsive web & mobile apps built for commuters and drivers.', descNe: 'यात्रु र चालकका लागि छिटो र सहज वेब तथा मोबाइल एप।' },
  { icon: Lock, titleEn: 'API & Security', titleNe: 'API र सुरक्षा', sub: 'Node.js + Express, JWT, OTP', descEn: 'Role-based access control with phone OTP verification.', descNe: 'भूमिका-आधारित पहुँच र फोन OTP प्रमाणीकरण।' },
  { icon: Radio, titleEn: 'Real-time', titleNe: 'वास्तविक समय', sub: 'Socket.IO', descEn: 'Low-latency GPS pings, seat updates, and SOS alerts.', descNe: 'तुरुन्त GPS अपडेट, सिट जानकारी र SOS सूचना।' },
  { icon: BrainCircuit, titleEn: 'AI Engine', titleNe: 'AI इन्जिन', sub: 'Smart ETA & Scoring', descEn: 'Predicts traffic delays, demand spikes, and optimal routes.', descNe: 'ट्राफिक ढिलाइ र उत्तम रुटको स्मार्ट अनुमान।' },
  { icon: BellRing, titleEn: 'Notify & Pay', titleNe: 'सूचना र भुक्तानी', sub: 'Push/SMS/Email, eSewa, Khalti, QR', descEn: 'Instant digital wallet checkout and multi-channel alerts.', descNe: 'eSewa र Khalti बाट तुरुन्त भुक्तानी र QR टिकट।' },
  { icon: Database, titleEn: 'Data & Maps', titleNe: 'डेटा र नक्सा', sub: 'PostgreSQL / Neon, OpenStreetMap', descEn: 'Reliable geospatial stop indexing and open mapping.', descNe: 'भरपर्दो डेटाबेस र OpenStreetMap नक्सा प्रणाली।' },
];

export default function TechStackSection() {
  const { tr } = useT();

  return (
    <section id="tech-stack" className="relative z-10 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge={tr('Architecture', 'प्रविधि')}
          nepaliSub="प्रविधि संरचना"
          title={tr('Modern stack built for reliability.', 'भरपर्दो र आधुनिक प्रविधि संरचना।')}
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STACK.map((item) => {
            const Icon = item.icon;
            return (
              <TiltCard key={item.titleEn}>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary/10 text-secondary dark:bg-accent/15 dark:text-accent">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-primary">{item.sub}</div>
                <h3 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{tr(item.titleEn, item.titleNe)}</h3>
                <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">{tr(item.descEn, item.descNe)}</p>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
