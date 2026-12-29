import { motion, useReducedMotion } from 'framer-motion';
import { Compass, HeartHandshake, Leaf, ShieldCheck, Users, MapPin, Bus, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import DhakaStrip from '@/components/nepal/DhakaStrip';
import { useT } from '@/i18n';
import { initials } from '@/utils/format';

export default function About() {
  const { tr } = useT();
  const reduced = useReducedMotion();

  const stats = [
    { value: '10', labelEn: 'Nepali Cities Mapped', labelNe: 'नेपाली शहरहरू', icon: MapPin },
    { value: '50K+', labelEn: 'Daily Commuters Target', labelNe: 'दैनिक यात्रु लक्ष्य', icon: Users },
    { value: '3', labelEn: 'Transit Vehicle Types', labelNe: 'सवारी साधन प्रकार', icon: Bus },
    { value: '24/7', labelEn: 'Live GPS & SOS', labelNe: 'प्रत्यक्ष जीपीएस र एसओएस', icon: Clock },
  ];

  const values = [
    {
      icon: Compass,
      titleEn: 'Radical Transparency',
      titleNe: 'पूर्ण पारदर्शिता',
      descEn: 'Official distance-based NPR fares with automatic student and senior citizen discounts.',
      descNe: 'दूरीमा आधारित आधिकारिक भाडादर तथा विद्यार्थी र ज्येष्ठ नागरिक छुट।',
    },
    {
      icon: ShieldCheck,
      titleEn: 'Passenger Safety First',
      titleNe: 'यात्रु सुरक्षा पहिलो',
      descEn: 'Verified drivers, live trip sharing with family, and instant one-tap SOS alerts.',
      descNe: 'प्रमाणित चालक, परिवारसँग लाइभ यात्रा शेयर र तुरुन्त एसओएस अलर्ट।',
    },
    {
      icon: HeartHandshake,
      titleEn: 'Built for Everyone',
      titleNe: 'सबैको लागि सुलभ',
      descEn: 'Full English & Nepali interface, accessible stop indicators, and low-bandwidth offline timetables.',
      descNe: 'नेपाली र अंग्रेजी भाषा, अपाङ्गता मैत्री स्टप र अफलाइन समय तालिका।',
    },
    {
      icon: Leaf,
      titleEn: 'Cleaner Cities',
      titleNe: 'स्वच्छ शहर',
      descEn: 'Championing electric Safa tempos and high-capacity buses to reduce Valley congestion.',
      descNe: 'उपत्यकाको जाम र प्रदूषण घटाउन विद्युतीय सफा टेम्पो र ठूला बसलाई प्रोत्साहन।',
    },
  ];

  const timeline = [
    {
      year: '2023',
      titleEn: 'Research on Ring Road Commutes',
      titleNe: 'चक्रपथ यात्रा अध्ययन',
      descEn: 'Mapped daily pain points of Kathmandu commuters waiting without schedules or fare clarity.',
      descNe: 'समय तालिका र भाडा स्पष्ट नहुँदा यात्रुले भोग्ने समस्याहरूको अध्ययन।',
    },
    {
      year: '2024',
      titleEn: 'Unified Prototype & Fleet Tracking',
      titleNe: 'प्रोटोटाइप र फ्लीट ट्र्याकिङ',
      descEn: 'Launched real-time GPS simulation across Ratna Park, Koteshwor, Kalanki, and Lagankhel.',
      descNe: 'रत्नपार्क, कोटेश्वर, कलंकी र लगनखेल रुटमा लाइभ जीपीएस परीक्षण।',
    },
    {
      year: '2025',
      titleEn: 'Multi-City & Digital Wallet Integration',
      titleNe: 'बहु-शहर र डिजिटल वालेट',
      descEn: 'Expanded to Pokhara, Itahari, and Dharan with QR boarding and instant NPR passes.',
      descNe: 'पोखरा, इटहरी र धरानमा विस्तारसँगै क्यूआर टिकट र डिजिटल पास।',
    },
    {
      year: '2026',
      titleEn: 'AI Route Assistant & Operator Suite',
      titleNe: 'एआई सहायक र सञ्चालक सुइट',
      descEn: 'Added smart crowd prediction, demand insights, and unified admin governance.',
      descNe: 'स्मार्ट भीड अनुमान, एआई सुझाव र एकीकृत प्रशासनिक प्रणाली।',
    },
  ];

  const team = [
    { name: 'Sandesh Adhikari', nameNe: 'सन्देश अधिकारी', roleEn: 'Platform Architect & Lead', roleNe: 'प्रणाली आर्किटेक्ट', city: 'Kathmandu' },
    { name: 'Aashish Maharjan', nameNe: 'आशिष महर्जन', roleEn: 'Maps & Telemetry Engineer', roleNe: 'नक्सा तथा जीपीएस इन्जिनियर', city: 'Lalitpur' },
    { name: 'Kritika Gurung', nameNe: 'कृतिका गुरुङ', roleEn: 'UX & Accessibility Designer', roleNe: 'युएक्स डिजाइनर', city: 'Pokhara' },
    { name: 'Bishwas Koirala', nameNe: 'विश्वास कोइराला', roleEn: 'Transit Operations & Data', roleNe: 'यातायात सञ्चालन विज्ञ', city: 'Itahari' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-10">
      {/* Hero */}
      <motion.section
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="card overflow-hidden p-0"
      >
        <DhakaStrip height={10} />
        <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary dark:bg-primary/20 dark:text-accent">
              {tr('About Nepal Transit Smart', 'नेपाल ट्रान्जिट स्मार्टको बारेमा')}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
              {tr('Reimagining public transport across Nepal.', 'नेपालको सार्वजनिक यातायातलाई स्मार्ट बनाउँदै।')}
            </h1>
            <p className="mt-1 text-sm font-bold text-primary dark:text-accent">हाम्रो उद्देश्य र कथा</p>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {tr(
                'Every day, hundreds of thousands of Nepalis rely on micro-buses, Safa tempos, and city buses—yet rarely know when the next vehicle will arrive or what the exact fare should be. Nepal Transit Smart brings passengers, drivers, fleet operators, and regulators onto one transparent, real-time platform.',
                'हरेक दिन लाखौं नेपालीहरू माइक्रोबस, सफा टेम्पो र बसमा यात्रा गर्छन्। तर सवारी कहिले आउँछ वा सही भाडा कति हो भन्ने स्पष्ट जानकारी नहुँदा सास्ती भोग्नुपर्छ। नेपाल ट्रान्जिट स्मार्टले यात्रु, चालक, सञ्चालक र नियामकलाई एउटै पारदर्शी प्रणालीमा जोड्छ।'
              )}
            </p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-secondary to-navy p-6 text-white">
            <h2 className="text-lg font-extrabold text-accent">{tr('Our Mission', 'हाम्रो लक्ष्य')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              {tr(
                'To make every public bus, micro-bus, and tempo ride predictable, safe, cashless, and dignified for every citizen.',
                'हरेक सार्वजनिक बस, माइक्रोबस र टेम्पो यात्रालाई भरपर्दो, सुरक्षित, क्यासलेस र मर्यादित बनाउनु।'
              )}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Stats */}
      <section aria-label={tr('Platform statistics', 'तथ्याङ्क')}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.labelEn} hover className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-accent">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{s.value}</div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">{tr(s.labelEn, s.labelNe)}</div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Values */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{tr('Our Core Values', 'हाम्रा मूल मूल्यहरू')}</h2>
          <p className="text-xs font-bold text-primary dark:text-accent">पारदर्शिता, सुरक्षा र पहुँच</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => {
            const Icon = v.icon;
            return (
              <Card key={v.titleEn} hover>
                <Icon className="h-7 w-7 text-secondary dark:text-accent" />
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{tr(v.titleEn, v.titleNe)}</h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{tr(v.descEn, v.descNe)}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Timeline */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{tr('Our Journey', 'हाम्रो यात्रा')}</h2>
          <p className="text-xs font-bold text-primary dark:text-accent">२०२३ देखि २०२६ सम्मको विकास</p>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {timeline.map((item) => (
            <Card key={item.year} className="relative border-t-4 border-t-primary">
              <span className="inline-block rounded-lg bg-accent/20 px-2.5 py-0.5 text-xs font-extrabold text-amber-900 dark:text-accent">
                {item.year}
              </span>
              <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white">{tr(item.titleEn, item.titleNe)}</h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{tr(item.descEn, item.descNe)}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Team */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{tr('Meet the Team', 'हाम्रो टोली')}</h2>
          <p className="text-xs font-bold text-primary dark:text-accent">नेपालका लागि नेपालीहरूद्वारा निर्मित</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m) => (
            <Card key={m.name} hover className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-lg font-extrabold text-white shadow-soft">
                {initials(m.name)}
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{tr(m.name, m.nameNe)}</h3>
              <p className="text-xs font-semibold text-primary dark:text-accent">{tr(m.roleEn, m.roleNe)}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{m.city}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <Card className="flex flex-col items-center justify-between gap-4 bg-gradient-to-r from-primary/10 via-accent/10 to-secondary/10 sm:flex-row">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {tr('Ready to experience smarter transit?', 'स्मार्ट यात्राको अनुभव गर्न तयार हुनुहुन्छ?')}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {tr('Try any role instantly with our interactive demo accounts.', 'हाम्रो डेमो खाताबाट तुरुन्तै प्रयास गर्नुहोस्।')}
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/login"><Button>{tr('Try Demo', 'डेमो हेर्नुहोस्')}</Button></Link>
          <Link to="/contact"><Button variant="outline">{tr('Contact Us', 'सम्पर्क गर्नुहोस्')}</Button></Link>
        </div>
      </Card>
    </div>
  );
}
