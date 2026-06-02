import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '../utils/i18n';

interface LanguageStore {
  language: 'en' | 'es';
  setLanguage: (lang: 'en' | 'es') => void;
  toggleLanguage: () => void;
}

export const useLanguageStore = create<LanguageStore>()(
  persist(
    (set, get) => ({
      language: 'en',
      setLanguage: (lang) => {
        i18n.changeLanguage(lang);
        set({ language: lang });
      },
      toggleLanguage: () => {
        const next = get().language === 'en' ? 'es' : 'en';
        i18n.changeLanguage(next);
        set({ language: next });
      },
    }),
    {
      name: 'smarttour-language',
      // Sync i18n with the persisted language on every app startup.
      // Without this, i18n always starts as 'en' even if the store has 'es'.
      onRehydrateStorage: () => (state) => {
        if (state?.language) i18n.changeLanguage(state.language);
      },
    }
  )
);
