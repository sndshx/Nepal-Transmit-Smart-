import Card from '@/components/common/Card';
import DhakaStrip from '@/components/nepal/DhakaStrip';
import { useT } from '@/i18n';
import { formatBs } from '@/utils/bsDate';

const SECTIONS = [
  {
    id: 'collection',
    titleEn: '1. Information We Collect',
    titleNe: '१. हामीले संकलन गर्ने जानकारी',
    bodyEn: 'We collect your name, Nepal mobile number (+977), selected city, and role (Passenger, Driver, or Operator) when you register. For Drivers and Operators, we also collect license numbers and PAN registration details for verification. During active trips or SOS alerts, GPS coordinates are processed to provide live tracking.',
    bodyNe: 'दर्ता गर्दा हामी तपाईंको नाम, नेपाली मोबाइल नम्बर (+977), शहर र भूमिका संकलन गर्छौं। चालक र सञ्चालकका लागि लाइसेन्स र प्यान विवरण पनि लिइन्छ। सक्रिय यात्रा वा एसओएस अलर्टको समयमा लाइभ ट्र्याकिङको लागि जीपीएस लोकेसन प्रयोग गरिन्छ।',
  },
  {
    id: 'usage',
    titleEn: '2. How We Use Your Data',
    titleNe: '२. तथ्याङ्कको प्रयोग',
    bodyEn: 'Your data is used to authenticate your account via OTP, issue QR tickets and transit passes, calculate NPR fares and student/senior discounts, display live vehicle ETAs, and dispatch emergency SOS notifications to fleet operators and administrators.',
    bodyNe: 'तपाईंको विवरण ओटीपी प्रमाणीकरण, क्यूआर टिकट र पास जारी गर्न, भाडा तथा छुट गणना गर्न, सवारीको आइपुग्ने समय देखाउन र आपतकालीन एसओएस सूचना पठाउन प्रयोग गरिन्छ।',
  },
  {
    id: 'location',
    titleEn: '3. Live Location & Trip Sharing',
    titleNe: '३. प्रत्यक्ष लोकेसन र यात्रा शेयरिङ',
    bodyEn: 'Drivers broadcast vehicle coordinates only while an active shift or trip is running. Passengers may optionally generate a temporary trip-sharing link for family members, which expires once the trip ends.',
    bodyNe: 'चालकहरूले सक्रिय शिफ्ट वा ट्रिप चलिरहेको बेला मात्र सवारीको लोकेसन प्रसारण गर्छन्। यात्रुहरूले चाहेमा परिवारका लागि अस्थायी यात्रा लिङ्क शेयर गर्न सक्छन्।',
  },
  {
    id: 'security',
    titleEn: '4. Data Retention & Security',
    titleNe: '४. सुरक्षा र अभिलेख संरक्षण',
    bodyEn: 'We apply role-based access controls so passengers only see their own bookings and wallet history, while administrators audit verification and SOS logs. In this interactive demo, data is stored locally in your browser storage and can be cleared anytime.',
    bodyNe: 'भूमिकामा आधारित पहुँच नियन्त्रण लागू गरिएको छ ताकि यात्रुले आफ्नै बुकिङ र वालेट मात्र देख्न सकून्। यस डेमो संस्करणमा तथ्याङ्क तपाईंको ब्राउजरमा सुरक्षित रहन्छ।',
  },
  {
    id: 'rights',
    titleEn: '5. Your Rights & Contact',
    titleNe: '५. तपाईंका अधिकार र सम्पर्क',
    bodyEn: 'You may update your profile details, download your trip history, or request account deactivation at any time by contacting our Kathmandu privacy desk at hello@nepaltransit.np or +977 9812345678.',
    bodyNe: 'तपाईंले जुनसुकै बेला आफ्नो प्रोफाइल अद्यावधिक गर्न वा खाता निष्क्रिय गर्न hello@nepaltransit.np वा +977 9812345678 मा सम्पर्क गर्न सक्नुहुन्छ।',
  },
];

export default function Privacy() {
  const { tr, lang } = useT();
  const updated = new Date('2026-01-15T00:00:00Z');

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div className="card overflow-hidden p-0">
        <DhakaStrip height={8} />
        <div className="p-6 sm:p-10">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">{tr('Privacy Policy', 'गोपनीयता नीति')}</h1>
          <p className="mt-1 text-xs font-bold text-primary dark:text-accent">तपाईंको व्यक्तिगत विवरणको सुरक्षा हाम्रो प्राथमिकता हो</p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {tr('Last updated:', 'अन्तिम अद्यावधिक:')} 15 Jan 2026 AD · {formatBs(updated, lang)}
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        <aside className="lg:col-span-1">
          <Card className="sticky top-24">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {tr('Table of Contents', 'विषयसूची')}
            </h2>
            <nav aria-label={tr('Table of Contents', 'विषयसूची')} className="mt-3 space-y-2">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="block rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-primary/10 hover:text-primary dark:text-slate-300 dark:hover:text-accent"
                >
                  {tr(s.titleEn, s.titleNe)}
                </a>
              ))}
            </nav>
          </Card>
        </aside>

        <div className="space-y-5 lg:col-span-3">
          {SECTIONS.map((s) => (
            <Card key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tr(s.titleEn, s.titleNe)}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{tr(s.bodyEn, s.bodyNe)}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
