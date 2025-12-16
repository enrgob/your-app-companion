import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { translations, Language, TranslationKey } from "@/lib/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = "healthmate-language";

function getSystemLanguage(): Language {
  const browserLang = navigator.language.split("-")[0];
  const supportedLanguages: Language[] = ["en", "hi", "es", "fr", "de"];
  
  if (supportedLanguages.includes(browserLang as Language)) {
    return browserLang as Language;
  }
  return "en";
}

function getSavedLanguage(): Language | null {
  const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (saved && ["en", "hi", "es", "fr", "de"].includes(saved)) {
    return saved as Language;
  }
  return null;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    // Check for saved preference first, then fall back to system language
    return getSavedLanguage() || getSystemLanguage();
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    // Update document language for accessibility
    document.documentElement.lang = lang;
  };

  const t = (key: TranslationKey): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  useEffect(() => {
    // Set initial document language
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
