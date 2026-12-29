import { ArrowRight, BarChart3, Building, CreditCard, Megaphone, Percent, Ticket } from 'lucide-react';
import { useT } from '@/i18n';
import SectionHeading from './SectionHeading';
import TiltCard from './TiltCard';

const MODELS = [
  { icon: Percent, titleEn: 'Booking Commission', titleNe: 'बुकिङ कमिसन', descEn: 'Small transparent fee per digital ticket booked.', descNe: 'प्रत्येक डिजिटल टिकट बुकिङमा सानो पारदर्शी शुल्क।' },
  { icon: Building, titleEn: 'Operator Subscription', titleNe: 'अपरेटर सदस्यता', descEn: 'Monthly SaaS tiers for fleet analytics & roster tools.', descNe: 'सवारी फ्लीट विश्लेषण र व्यवस्थापनका लागि मासिक योजना।' },
  { icon: CreditCard, titleEn: 'Payment Service Fee', titleNe: 'भुक्तानी सेवा शुल्क', descEn: 'Seamless settlement margin on eSewa & Khalti volume.', descNe: 'eSewa र Khalti भुक्तानी सेटलमेन्ट सेवा शुल्क।' },
  { icon: Ticket, titleEn: 'Passes and Premium', titleNe: 'पास र प्रिमियम', descEn: 'Student, commuter & tourist multi-ride transit passes.', descNe: 'विद्यार्थी, यात्रु र पर्यटकका लागि मासिक ट्रान्जिट पास।' },
  { icon: Megaphone, titleEn: 'Ads and Sponsorship', titleNe: 'विज्ञापन र प्रायोजन', descEn: 'Hyper-local stop & route promotions for businesses.', descNe: 'स्थानीय व्यवसायका लागि रुट र बिसौनी विज्ञापन।' },
  { icon: BarChart3, titleEn: 'Data and Insights', titleNe: 'डेटा र विश्लेषण', descEn: 'Anonymized urban mobility insights—personal data is never sold.', descNe: 'सहर योजनाका लागि अज्ञात यातायात डेटा — व्यक्तिगत डेटा कहिल्यै बेचिँदैन।' },
];

export default function BusinessModelSection() {
  const { tr } = useT();

  return (
    <section id="business" className="relative z-10 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge={tr('Business Model', 'व्यापार मोडेल')}
          nepaliSub="व्यापार मोडेल"
          title={tr('Sustainable transit economics.', 'दिगो र पारदर्शी व्यापार मोडेल।')}
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {MODELS.map((m) => {
            const Icon = m.icon;
            return (
              <TiltCard key={m.titleEn}>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-accent">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{tr(m.titleEn, m.titleNe)}</h3>
                <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">{tr(m.descEn, m.descNe)}</p>
              </TiltCard>
            );
          })}
        </div>

        {/* Roadmap Line */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 rounded-3xl border border-black/10 bg-white/80 p-5 text-xs font-extrabold shadow-soft backdrop-blur-xl dark:border-white/15 dark:bg-white/5 sm:text-sm">
          <span className="rounded-full bg-emerald-500/15 px-4 py-1.5 text-emerald-700 dark:text-emerald-300">
            {tr('Free for passengers at launch', 'सुरुवातमा यात्रुका लागि निःशुल्क')}
          </span>
          <ArrowRight className="h-4 w-4 text-primary" />
          <span className="rounded-full bg-primary/10 px-4 py-1.5 text-primary dark:text-accent">
            {tr('Commission & subscriptions next', 'त्यसपछि कमिसन र सदस्यता')}
          </span>
          <ArrowRight className="h-4 w-4 text-primary" />
          <span className="rounded-full bg-secondary/10 px-4 py-1.5 text-secondary dark:text-blue-300">
            {tr('Ads, passes & data later', 'पछिल्लो चरणमा विज्ञापन, पास र डेटा')}
          </span>
        </div>
      </div>
    </section>
  );
}
