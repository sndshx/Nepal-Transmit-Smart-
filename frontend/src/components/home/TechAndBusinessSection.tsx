import {
  BarChart3,
  BrainCircuit,
  Building2,
  Code2,
  Cpu,
  Database,
  Globe2,
  Layers,
  Megaphone,
  Percent,
  Radio,
  Ticket,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import SectionHeader from './SectionHeader';
import Badge from '@/components/common/Badge';
import { useT } from '@/i18n';

/** Sections 9 & 10: Tech Stack (6 cards) & Business Model + 3-Phase Roadmap. */
export default function TechAndBusinessSection() {
  const { tr } = useT();
  const reduced = useReducedMotion();

  const stack = [
    { icon: Code2, name: 'React + TypeScript', role: tr('Strict type-safe SPA frontend', 'टाइप-सेफ आधुनिक फ्रन्टएन्ड') },
    { icon: Layers, name: 'Tailwind CSS', role: tr('Responsive design tokens & dark mode', 'डार्क मोड सहितको रेस्पोन्सिभ डिजाइन') },
    { icon: Globe2, name: 'Leaflet + OpenStreetMap', role: tr('Open-source live fleet & stop mapping', 'लाइभ सवारी र स्टप म्यापिङ') },
    { icon: Cpu, name: 'Node.js + Express', role: tr('REST APIs, fare engine & validation', 'फास्ट एपीआई र भाडा इन्जिन') },
    { icon: Database, name: 'PostgreSQL (Neon)', role: tr('Serverless relational data & audit logs', 'सुरक्षित डाटाबेस र अडिट लग') },
    { icon: Radio, name: 'Socket.IO + JWT', role: tr('Real-time GPS telemetry & role security', 'रियलटाइम जीपीएस र टोकन सुरक्षा') },
  ];

  const revenue = [
    { icon: Percent, title: tr('Ticket Commission', 'टिकट कमिसन'), desc: tr('Micro-commission per digital booking settled automatically.', 'प्रत्येक डिजिटल बुकिङमा सानो सेवा शुल्क।') },
    { icon: Ticket, title: tr('Commuter Passes', 'यात्रु पास सदस्यता'), desc: tr('Weekly and monthly unlimited corridor passes for daily riders.', 'दैनिक यात्रुका लागि साप्ताहिक र मासिक पास।') },
    { icon: Building2, title: tr('Operator SaaS', 'सञ्चालक सफ्टवेयर शुल्क'), desc: tr('Fleet dashboard, driver payroll, and AI insights subscription.', 'यातायात समितिका लागि फ्लीट र एआई ड्यासबोर्ड।') },
    { icon: Megaphone, title: tr('Hyperlocal Ads', 'स्थानीय विज्ञापन'), desc: tr('Geo-targeted stop and route promotions for local businesses.', 'स्टप र रुट आधारित स्थानीय व्यवसाय विज्ञापन।') },
    { icon: BarChart3, title: tr('Transit Data Insights', 'यातायात डाटा विश्लेषण'), desc: tr('Anonymized corridor flow reports for urban planners.', 'शहरी योजनाका लागि अनाम यात्रु प्रवाह रिपोर्ट।') },
    { icon: BrainCircuit, title: tr('Premium AI Suite', 'प्रिमियम एआई सुविधा'), desc: tr('Advanced demand forecasting and dynamic dispatch for large fleets.', 'ठूला फ्लीटका लागि माग पूर्वानुमान र अटो-डिस्प्याच।') },
  ];

  const phases = [
    { phase: tr('Phase 1 · Live', 'चरण १ · सक्रिय'), place: tr('Kathmandu Valley', 'काठमाडौँ उपत्यका'), desc: tr('Kathmandu, Lalitpur & Bhaktapur core corridors.', 'काठमाडौँ, ललितपुर र भक्तपुर मुख्य रुट।'), tone: 'success' as const },
    { phase: tr('Phase 2 · Scaling', 'चरण २ · विस्तार'), place: tr('Pokhara · Itahari · Dharan', 'पोखरा · इटहरी · धरान'), desc: tr('Regional tourist & eastern highway hubs.', 'पर्यटकीय र पूर्वी राजमार्ग केन्द्रहरू।'), tone: 'primary' as const },
    { phase: tr('Phase 3 · National', 'चरण ३ · राष्ट्रिय'), place: tr('All 7 Provinces', 'सबै ७ प्रदेश'), desc: tr('Chitwan, Butwal, Birgunj, Biratnagar & intercity.', 'चितवन, बुटवल, वीरगञ्ज, विराटनगर र अन्तर-शहर।'), tone: 'accent' as const },
  ];

  return (
    <>
      {/* 9) Tech Stack */}
      <section id="tech-stack" className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <SectionHeader
          eyebrow={tr('Engineering Foundation', 'प्राविधिक आधार')}
          title={tr('Modern, Reliable Tech Stack', 'आधुनिक र भरपर्दो प्रविधि')}
          subtitleNe="प्रविधि · Architecture"
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stack.map((t, idx) => (
            <motion.div
              key={t.name}
              initial={reduced ? undefined : { opacity: 0, y: 14 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="card flex items-start gap-4 p-5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary dark:bg-blue-400/15 dark:text-blue-300">
                <t.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{t.name}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 10) Business Model + Roadmap */}
      <section id="business-model" className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <SectionHeader
          eyebrow={tr('Sustainable Growth', 'दिगो व्यवसाय')}
          title={tr('Business Model & Rollout Roadmap', 'व्यवसाय मोडेल र विस्तार योजना')}
          subtitleNe="व्यवसाय मोडेल · Revenue & Expansion"
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {revenue.map((r) => (
            <div key={r.title} className="card p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20 text-amber-800 dark:text-accent">
                <r.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3.5 text-base font-extrabold text-slate-900 dark:text-white">{r.title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.desc}</p>
            </div>
          ))}
        </div>

        {/* Roadmap line */}
        <div className="card mt-8 p-6 sm:p-8">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {tr('Rollout Roadmap', 'विस्तार रोडम्याप')}
          </h3>
          <div className="relative mt-6 grid gap-6 md:grid-cols-3">
            <div
              aria-hidden="true"
              className="absolute left-4 right-4 top-3.5 hidden h-0.5 bg-gradient-to-r from-success via-primary to-accent md:block"
            />
            {phases.map((p) => (
              <div key={p.phase} className="relative flex flex-col gap-2 md:pt-8">
                <span
                  aria-hidden="true"
                  className="hidden h-3.5 w-3.5 rounded-full bg-primary ring-4 ring-paper dark:ring-navy-800 md:absolute md:left-0 md:top-2 md:block"
                />
                <div className="flex items-center gap-2">
                  <Badge tone={p.tone}>{p.phase}</Badge>
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">{p.place}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
