import Card from '@/components/common/Card';
import DhakaStrip from '@/components/nepal/DhakaStrip';
import { useT } from '@/i18n';
import { formatBs } from '@/utils/bsDate';

const SECTIONS = [
  {
    id: 'acceptance',
    titleEn: '1. Acceptance of Terms',
    titleNe: '१. सर्तहरूको स्वीकृति',
    bodyEn: 'By accessing or using Nepal Transit Smart as a Passenger, Driver, Operator, or Administrator, you agree to comply with these Terms of Service and applicable Nepal public transport regulations.',
    bodyNe: 'नेपाल ट्रान्जिट स्मार्ट प्रयोग गरेर तपाईं यी सेवाका सर्तहरू तथा प्रचलित नेपाली सार्वजनिक यातायात नियमहरू पालना गर्न सहमत हुनुहुन्छ।',
  },
  {
    id: 'accounts',
    titleEn: '2. Accounts & Verification',
    titleNe: '२. खाता र प्रमाणीकरण',
    bodyEn: 'Accounts are tied to a valid Nepal mobile number (+977). Driver and Operator accounts require administrative verification of valid driving licenses and company registration before accessing fleet tools.',
    bodyNe: 'प्रत्येक खाता मान्य नेपाली मोबाइल नम्बर (+977) सँग जोडिएको हुन्छ। चालक र सञ्चालक खाताका लागि सवारी चालक अनुमतिपत्र र कम्पनी दर्ताको प्रमाणीकरण आवश्यक पर्छ।',
  },
  {
    id: 'fares',
    titleEn: '3. Fares, Passes & Wallet',
    titleNe: '३. भाडा, पास र वालेट',
    bodyEn: 'All fares are denominated in Nepalese Rupees (NPR / रू). Discounts for students and senior citizens apply according to active Fare Policy settings. Wallet balances and passes are non-transferable.',
    bodyNe: 'सबै भाडा नेपाली रुपैयाँ (रू) मा गणना गरिन्छ। विद्यार्थी र ज्येष्ठ नागरिक छुट सक्रिय भाडा नीति अनुसार लागू हुन्छ। वालेट र पास अरूलाई हस्तान्तरण गर्न मिल्दैन।',
  },
  {
    id: 'conduct',
    titleEn: '4. Safety & Acceptable Use',
    titleNe: '४. सुरक्षा र उचित प्रयोग',
    bodyEn: 'Misuse of the SOS emergency button, falsification of QR tickets, or GPS spoofing will result in immediate account suspension or permanent blocking by platform administrators.',
    bodyNe: 'आकस्मिक एसओएस बटनको दुरुपयोग, नक्कली क्यूआर टिकट वा जीपीएस छेडछाड गरेमा खाता तुरुन्त निलम्बन वा स्थायी रूपमा बन्द गरिनेछ।',
  },
  {
    id: 'liability',
    titleEn: '5. Service Availability',
    titleNe: '५. सेवा उपलब्धता',
    bodyEn: 'Live ETAs and route suggestions are estimates based on GPS telemetry and traffic conditions across Nepal. Nepal Transit Smart strives for high reliability but is not liable for delays caused by roadblocks, weather, or strikes.',
    bodyNe: 'प्रत्यक्ष समय अनुमान जीपीएस र ट्राफिक अवस्था अनुसार देखाइन्छ। मौसम, सडक अवरोध वा बन्दका कारण हुने ढिलाइको लागि प्रणाली जिम्मेवार हुनेछैन।',
  },
];

export default function Terms() {
  const { tr, lang } = useT();
  const updated = new Date('2026-01-15T00:00:00Z');

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div className="card overflow-hidden p-0">
        <DhakaStrip height={8} />
        <div className="p-6 sm:p-10">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">{tr('Terms of Service', 'सेवाका सर्तहरू')}</h1>
          <p className="mt-1 text-xs font-bold text-primary dark:text-accent">प्लेटफर्म प्रयोगका नियम र दायित्वहरू</p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {tr('Effective:', 'लागू मिति:')} 15 Jan 2026 AD · {formatBs(updated, lang)}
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
