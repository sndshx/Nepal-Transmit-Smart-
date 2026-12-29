import { useLangStore } from '@/store/langStore';
import { en, type Dict } from './en';
import { ne } from './ne';

const dicts: Record<'en' | 'ne', Dict> = { en, ne };

/**
 * Translation hook.
 *  t('login')            -> shared dictionary key
 *  tr('Book now', 'बुक गर्नुहोस्') -> inline bilingual string (use for page-specific copy)
 */
export function useT() {
  const lang = useLangStore((s) => s.lang);
  return {
    lang,
    t: (k: keyof Dict) => dicts[lang][k] ?? en[k],
    tr: (e: string, n: string) => (lang === 'ne' ? n : e),
  };
}
export { en, ne };
