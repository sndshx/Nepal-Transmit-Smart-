import { useLangStore } from '@/store/langStore';
import { cn } from '@/utils/format';

export default function LangToggle({ className }: { className?: string }) {
  const { lang, toggle } = useLangStore();
  return (
    <button onClick={toggle} aria-label={lang === 'en' ? 'Switch to Nepali' : 'Switch to English'}
      className={cn('rounded-xl border border-black/10 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:text-slate-100 dark:hover:bg-white/10', className)}>
      {lang === 'en' ? 'नेपाली' : 'EN'}
    </button>
  );
}
