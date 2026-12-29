import AssistantChat from '@/components/passenger/AssistantChat';
import { useT } from '@/i18n';

export default function Assistant() {
  const { tr } = useT();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{tr('Smart Travel Assistant', 'स्मार्ट यात्रा सहायक')}</h1>
        <p className="subtle mt-0.5 text-xs">{tr('Ask in English or Nepali, by text or voice', 'नेपाली वा अङ्ग्रेजीमा टाइप वा आवाजबाट सोध्नुहोस्')}</p>
      </div>
      <AssistantChat />
    </div>
  );
}
