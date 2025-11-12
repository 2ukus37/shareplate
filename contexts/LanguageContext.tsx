import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { translations, TranslationKey } from '../translations';

interface LanguageContextType {
  locale: string;
  setLocale: (locale: string) => void;
  t: (key: TranslationKey, vars?: { [key: string]: string | number }) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<string>(localStorage.getItem('shareplate_locale') || 'en');

  useEffect(() => {
    localStorage.setItem('shareplate_locale', locale);
  }, [locale]);

  const setLocale = (newLocale: string) => {
    if (translations[newLocale]) {
      setLocaleState(newLocale);
    }
  };

  const t = (key: TranslationKey, vars?: { [key: string]: string | number }): string => {
    let text = translations[locale]?.[key] || translations['en'][key];
    if (vars) {
        Object.keys(vars).forEach(varKey => {
            const regex = new RegExp(`{{${varKey}}}`, 'g');
            text = text.replace(regex, String(vars[varKey]));
        });
    }
    return text;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
