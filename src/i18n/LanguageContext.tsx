import React, { createContext, useContext } from 'react';
import { translations, Translations } from './index';
import { useStore } from '../store/useStore';

const LanguageContext = createContext<Translations>(translations['en'] as Translations);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useStore((s) => s.language);
  const t = (translations[language] ?? translations['en']) as Translations;
  return (
    <LanguageContext.Provider value={t}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useT(): Translations {
  return useContext(LanguageContext);
}
