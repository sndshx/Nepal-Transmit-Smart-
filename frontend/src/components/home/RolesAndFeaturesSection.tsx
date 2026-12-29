import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  CreditCard,
  FileCheck,
  Gauge,
  KeyRound,
  Lock,
  MapPinned,
  QrCode,
  Radio,
  Route,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import SectionHeader from './SectionHeader';
import Tabs from '@/components/common/Tabs';
import Badge from '@/components/common/Badge';
import { useT } from '@/i18n';

/** Sections 4 & 5: For Everyone (4 role cards) & Key Features (4 tabbed grids). */
export default function RolesAndFeaturesSection() {
  const { tr } = useT();
  const reduced = useReducedMotion();
  const [tab, setTab] = useState('passenger');

  const roles = [
    {
      role: 'passenger',
      title: tr('Passenger', 'यात्रु'),
      subtitle: tr('Daily commuters & travelers', 'दैनिक यात्रुहरू'),
      desc: tr(
        'Search routes, compare Best/Cheapest/Fastest, book seats, pay via Wallet/eSewa/Khalti, and track live.',
        'रुट खोज्नुहोस्, तुलना गर्नुहोस्, सिट बुक गर्नुहोस्, डिजिटल भुक्तानी र लाइभ ट्र्याक गर्नुहोस्।',
      ),
      tone: 'primary' as const,
      icon: Users,
    },
    {
      role: 'driver',
      title: tr('Driver', 'चालक'),
      subtitle: tr('Bus, micro & tempo pilots', 'बस, माइक्रो र टेम्पो चालक'),
      desc: tr(
        'Start shifts, broadcast live GPS, manage stop-by-stop passenger load, verify QR tickets, and track earnings.',
        'सिफ्ट सुरु गर्नुहोस्, लाइभ जीपीएस पठाउनुहोस्, क्यूआर टिकट जाँच्नुहोस् र आम्दानी हेर्नुहोस्।',
      ),
      tone: 'secondary' as const,
      icon: Gauge,
    },
    {
      role: 'operator',
      title: tr('Operator', 'सञ्चालक'),
      subtitle: tr('Yatayat & fleet owners', 'यातायात समिति र व्यवसायी'),
      desc: tr(
        'Monitor live fleet, schedule trips, assign drivers, inspect expenses, and act on AI demand insights.',
        'लाइभ फ्लीट हेर्नुहोस्, तालिका बनाउनुहोस्, चालक खटाउनुहोस् र एआई सुझाव पाउनुहोस्।',
      ),
      tone: 'accent' as const,
      icon: Building2,
    },
    {
      role: 'admin',
      title: tr('Admin', 'प्रशासक'),
      subtitle: tr('City & platform governance', 'प्रणाली र शहर नियमन'),
      desc: tr(
        'Verify operators & vehicles, resolve SOS alerts, set fare policies, inspect fraud flags, and broadcast notices.',
        'सवारी प्रमाणित गर्नुहोस्, एसओएस समाधान गर्नुहोस्, भाडा नीति र सुरक्षा नियमन गर्नुहोस्।',
      ),
      tone: 'success' as const,
      icon: ShieldCheck,
    },
  ];

  const featureMap: Record<string, { icon: typeof Ticket; title: string; desc: string }[]> = {
    passenger: [
      { icon: Route, title: tr('Multimodal Search', 'स्मार्ट रुट खोज'), desc: tr('Find direct or transfer trips across micros, tempos, and buses.', 'माइक्रो, टेम्पो र बसका लागि सिधा वा ट्रान्सफर रुट।') },
      { icon: QrCode, title: tr('Instant QR Tickets', 'तुरुन्त क्यूआर टिकट'), desc: tr('Paperless boarding passes stored offline-ready in your app.', 'अफलाइन पनि चल्ने कागजरहित क्यूआर टिकट।') },
      { icon: Wallet, title: tr('NPR Digital Wallet', 'नेपाली डिजिटल वालेट'), desc: tr('Top up with eSewa or Khalti; earn loyalty passes & discounts.', 'इसेवा वा खल्तीबाट टप-अप र मासिक पास सुविधा।') },
      { icon: Radio, title: tr('Live Bus Radar', 'लाइभ बस राडार'), desc: tr('Real-time vehicle movement and stop-level ETA countdowns.', 'नक्सामा गाडीको प्रत्यक्ष गति र आगमन समय।') },
      { icon: ShieldAlert, title: tr('One-Tap SOS & Share', 'एसओएस र यात्रा सेयर'), desc: tr('Alert control room and share live trip status with family.', 'परिवारलाई लाइभ लोकेसन सेयर र आपतकालीन एसओएस।') },
      { icon: Bell, title: tr('Smart Delay Alerts', 'ढिलाइ सूचना'), desc: tr('Proactive notifications when traffic slows down your route.', 'जाम वा ढिलाइ हुँदा तुरुन्त सूचना।') },
    ],
    driver: [
      { icon: Radio, title: tr('One-Tap GPS Broadcast', 'एक-क्लिक जीपीएस'), desc: tr('Stream live coordinates and speed to passengers and operators.', 'यात्रु र सञ्चालकलाई लाइभ लोकेसन पठाउनुहोस्।') },
      { icon: Ticket, title: tr('QR Boarding Scanner', 'क्यूआर स्क्यानर'), desc: tr('Verify passenger tickets and seat numbers in under a second.', 'एक सेकेन्डमै यात्रुको टिकट र सिट प्रमाणित गर्नुहोस्।') },
      { icon: Users, title: tr('Live Load Counter', 'सिट र भीड काउन्टर'), desc: tr('Update available seats so stops see accurate crowd badges.', 'स्टपका यात्रुलाई सही सिट संख्या देखाउनुहोस्।') },
      { icon: CalendarClock, title: tr('Shift & Trip Scheduler', 'सिफ्ट र ट्रिप तालिका'), desc: tr('View assigned departures, next stops, and turnaround times.', 'तोकिएका ट्रिप र समयतालिका सहजै हेर्नुहोस्।') },
      { icon: CreditCard, title: tr('Daily Earnings Ledger', 'दैनिक आम्दानी विवरण'), desc: tr('Automatic breakdown of digital fares, cash, and incentives.', 'डिजिटल र नगद भाडाको स्पष्ट हिसाब।') },
      { icon: BarChart3, title: tr('Fleet & Expense Logs', 'खर्च र मर्मत लग'), desc: tr('Operators track fuel, repairs, routes, and trip replays.', 'इन्धन, मर्मत र ट्रिप रिप्ले विश्लेषण।') },
    ],
    admin: [
      { icon: FileCheck, title: tr('KYB & Vehicle Verification', 'सवारी र कागजात प्रमाणीकरण'), desc: tr('Approve operators, bluebooks, and driver licenses cleanly.', 'ब्लुबुक, लाइसेन्स र समितिको डिजिटल प्रमाणीकरण।') },
      { icon: ShieldAlert, title: tr('SOS Command Center', 'एसओएस कमान्ड सेन्टर'), desc: tr('Real-time incident triage with full audit trail logging.', 'तुरुन्त आपतकालीन कारबाही र अडिट लग।') },
      { icon: Wallet, title: tr('Dynamic Fare Policy', 'भाडा नीति व्यवस्थापन'), desc: tr('Configure base fare, per-km rates, and student/senior discounts.', 'आधारभूत भाडा, प्रतिकिमी दर र छुट व्यवस्थापन।') },
      { icon: Activity, title: tr('Fraud & Anomaly Rules', 'ठगी र असामान्यता जाँच'), desc: tr('Detect duplicate tickets, GPS spoofing, and irregular fares.', 'नक्कली टिकट र असामान्य गतिविधि पहिचान।') },
      { icon: MapPinned, title: tr('City-Wide Live Map', 'शहरव्यापी लाइभ नक्सा'), desc: tr('Monitor every active vehicle and congestion corridor at once.', 'सबै सक्रिय गाडी र जाम क्षेत्र एकै ठाउँमा।') },
      { icon: TrendingUp, title: tr('Ridership Analytics', 'यात्रु तथ्याङ्क'), desc: tr('Export CSV reports on revenue, peak hours, and route demand.', 'आम्दानी र मागको विस्तृत रिपोर्ट निर्यात।') },
    ],
    platform: [
      { icon: Lock, title: tr('JWT & Role-Based Access', 'सुरक्षित भूमिका पहुँच'), desc: tr('Strict separation across Passenger, Driver, Operator, and Admin.', 'प्रत्येक भूमिकाका लागि सुरक्षित पहुँच नियन्त्रण।') },
      { icon: KeyRound, title: tr('Encrypted Audit Trails', 'पूर्ण अडिट लग'), desc: tr('Every policy edit, SOS resolution, and verification is logged.', 'हरेक महत्त्वपूर्ण कार्यको सुरक्षित अभिलेख।') },
      { icon: Radio, title: tr('Socket.IO Realtime Mesh', 'रियलटाइम सिङ्क'), desc: tr('Sub-2-second telemetry updates for locations, ETAs, and alerts.', 'लोकेसन र सूचनाको तत्काल आदानप्रदान।') },
      { icon: ShieldCheck, title: tr('Bilingual EN / नेपाली', 'द्विभाषी प्रणाली'), desc: tr('Instant language toggle plus Bikram Sambat (BS) calendar support.', 'अङ्ग्रेजी र नेपाली भाषा तथा विक्रम संवत् मिति।') },
      { icon: Gauge, title: tr('Low-Bandwidth Friendly', 'कम इन्टरनेटमा चल्ने'), desc: tr('Lightweight payloads designed for Nepal’s 3G/4G corridors.', 'नेपालको मोबाइल नेटवर्क सुहाउँदो हल्का प्रणाली।') },
      { icon: UserCheck, title: tr('Accessibility First', 'पहुँचयोग्य डिजाइन'), desc: tr('Wheelchair-accessible stop tags, voice search, and reduced motion.', 'ह्वीलचेयर मैत्री स्टप र भ्वाइस सर्च सुविधा।') },
    ],
  };

  return (
    <>
      {/* 4) For Everyone */}
      <section id="roles" className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <SectionHeader
          eyebrow={tr('4 Dedicated Portals', '४ समर्पित पोर्टलहरू')}
          title={tr('Built for Everyone in Transit', 'यातायातका सबै सहभागीका लागि')}
          subtitleNe="सबैका लागि · For Everyone"
          description={tr(
            'Whether you ride daily, drive a microbus, manage a yatayat fleet, or govern city transit—step straight into your workspace.',
            'यात्रु, चालक, सञ्चालक वा प्रशासक — आफ्नो भूमिका अनुसारको पोर्टलमा सिधै प्रवेश गर्नुहोस्।',
          )}
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map((r, idx) => (
            <motion.div
              key={r.role}
              initial={reduced ? undefined : { opacity: 0, y: 18 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="card flex flex-col justify-between p-6 hover:-translate-y-1 hover:shadow-lift"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-accent/15 dark:text-accent">
                    <r.icon className="h-5 w-5" />
                  </div>
                  <Badge tone={r.tone}>{r.title}</Badge>
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">{r.title}</h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{r.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{r.desc}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-black/5 pt-4 dark:border-white/10">
                <Link
                  to={`/login?role=${r.role}`}
                  className="inline-flex items-center gap-1.5 text-sm font-extrabold text-primary hover:underline dark:text-accent"
                >
                  {tr('Open portal', 'पोर्टल खोल्नुहोस्')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/register" className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white">
                  {tr('Register', 'दर्ता')}
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5) Key Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <SectionHeader
          eyebrow={tr('Platform Capabilities', 'प्रणालीका क्षमताहरू')}
          title={tr('Key Features by Role', 'भूमिका अनुसार मुख्य विशेषताहरू')}
          subtitleNe="मुख्य विशेषताहरू · Key Features"
        />

        <div className="mx-auto mt-8 max-w-2xl">
          <Tabs
            active={tab}
            onChange={setTab}
            tabs={[
              { id: 'passenger', label: tr('Passenger', 'यात्रु') },
              { id: 'driver', label: tr('Driver & Operator', 'चालक र सञ्चालक') },
              { id: 'admin', label: tr('Admin', 'प्रशासक') },
              { id: 'platform', label: tr('Platform & Security', 'प्लेटफर्म र सुरक्षा') },
            ]}
          />
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featureMap[tab].map((f) => (
            <div key={f.title} className="card p-5 transition hover:border-primary/25">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary dark:bg-blue-400/15 dark:text-blue-300">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3.5 text-base font-extrabold text-slate-900 dark:text-white">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
