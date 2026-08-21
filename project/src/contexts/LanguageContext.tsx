import React, { createContext, useContext, useState } from 'react';
import t, { Lang } from '@/lib/translations';

type LanguageContextType = {
  lang: Lang;
  setLang: (l: Lang) => void;
  T: typeof t['ca'];
};

const LanguageContext = createContext<LanguageContextType>({
  lang: 'ca',
  setLang: () => {},
  T: t['ca'],
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = localStorage.getItem('lang') as Lang | null;
    return stored && ['ca', 'es', 'en'].includes(stored) ? stored : 'ca';
  });

  const setLang = (l: Lang) => {
    localStorage.setItem('lang', l);
    setLangState(l);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, T: t[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
