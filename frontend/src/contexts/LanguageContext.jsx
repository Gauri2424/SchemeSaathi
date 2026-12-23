import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { TRANSLATIONS, LANGUAGES } from '../utils/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem('ss_language');
      if (saved === 'en' || saved === 'hi' || saved === 'mr') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  useEffect(() => {
    try {
      localStorage.setItem('ss_language', language);
      document.documentElement.lang = language;
    } catch {
      // ignore
    }
  }, [language]);

  const setLanguage = (code) => {
    if (code === 'en' || code === 'hi' || code === 'mr') {
      setLanguageState(code);
    }
  };

  const t = useMemo(() => TRANSLATIONS[language] || TRANSLATIONS.en, [language]);

  const getSchemeDescription = (scheme) => {
    if (!scheme) return '';
    if (language === 'hi' && scheme.descriptionHi) return scheme.descriptionHi;
    if (language === 'mr' && scheme.descriptionMr) return scheme.descriptionMr;
    return scheme.description;
  };

  const getSchemeLocalTitle = (scheme) => {
    if (!scheme) return '';
    return scheme.localTitle?.[language] || scheme.localTitle?.en || '';
  };

  const value = {
    language,
    setLanguage,
    languages: LANGUAGES,
    t,
    getSchemeDescription,
    getSchemeLocalTitle,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
