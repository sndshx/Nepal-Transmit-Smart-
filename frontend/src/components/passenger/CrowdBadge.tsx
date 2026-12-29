import { Users } from 'lucide-react';
import Badge from '@/components/common/Badge';
import { useT } from '@/i18n';

export default function CrowdBadge({ level }: { level: 'low' | 'medium' | 'high' }) {
  const { tr } = useT();
  const map = { low: { tone: 'success', en: 'Seats free', ne: 'सिट खाली' }, medium: { tone: 'warning', en: 'Filling up', ne: 'भरिँदै' }, high: { tone: 'danger', en: 'Crowded', ne: 'भीड' } } as const;
  const m = map[level];
  return <Badge tone={m.tone}><Users className="h-3 w-3" />{tr(m.en, m.ne)}</Badge>;
}
