import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Lang = 'en' | 'ne';
interface LangState { lang: Lang; setLang: (l: Lang) => void; toggle: () => void }

export const useLangStore = create<LangState>()(
  persist(
    (set, get) => ({
      lang: 'en',
      setLang: (lang) => { document.documentElement.lang = lang; set({ lang }); },
      toggle: () => { const lang = get().lang === 'en' ? 'ne' : 'en'; document.documentElement.lang = lang; set({ lang }); },
    }),
    { name: 'nts-lang', onRehydrateStorage: () => (s) => { if (s) document.documentElement.lang = s.lang; } },
  ),
);
