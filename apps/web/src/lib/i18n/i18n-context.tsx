'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { startDomTranslator, type PhraseDictionary } from './dom-translator';
import { findLanguage, loadDictionary, type LanguageCode } from './languages';

interface I18nContextType {
  /** The language on screen now. */
  language: LanguageCode;
  /** The chosen language while its words are still downloading. */
  loadingLanguage: LanguageCode | null;
  setLanguage: (lang: LanguageCode) => void;
}

const STORAGE_KEY = 'billcraft_lang';

const I18nContext = createContext<I18nContextType>({
  language: 'en',
  loadingLanguage: null,
  setLanguage: () => {},
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [shown, setShown] = useState<{ language: LanguageCode; phrases?: PhraseDictionary }>({ language: 'en' });
  const [loadingLanguage, setLoadingLanguage] = useState<LanguageCode | null>(null);
  const latestRequest = useRef(0);

  // The page changes only once the words have arrived, so it is never left half in each language.
  const show = useCallback(async (code: LanguageCode) => {
    const request = ++latestRequest.current;
    const load = findLanguage(code)?.load;
    if (!load) {
      setLoadingLanguage(null);
      setShown({ language: 'en' });
      return;
    }
    setLoadingLanguage(code);
    const phrases = await loadDictionary(load, () => latestRequest.current === request);
    if (!phrases) return;
    setLoadingLanguage(null);
    setShown({ language: code, phrases });
  }, []);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      // Storage can be blocked. The page then starts in English.
    }
    const language = findLanguage(saved);
    if (language?.load) void show(language.code);
    const requests = latestRequest;
    return () => {
      requests.current++;
    };
  }, [show]);

  useEffect(() => {
    document.documentElement.lang = shown.language;
    document.documentElement.dir = findLanguage(shown.language)?.rightToLeft ? 'rtl' : 'ltr';
    if (shown.phrases) return startDomTranslator(document.body, shown.phrases);
  }, [shown]);

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        // The choice then lasts only for this visit.
      }
      void show(lang);
    },
    [show]
  );

  return (
    <I18nContext.Provider value={{ language: shown.language, loadingLanguage, setLanguage }}>
      {children}
      {loadingLanguage && (
        <div
          role="status"
          translate="no"
          lang={loadingLanguage}
          className="no-print pointer-events-none fixed inset-x-0 top-20 z-[60] mx-auto flex w-fit items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground shadow-lg"
        >
          <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
          {findLanguage(loadingLanguage)?.label}…
        </div>
      )}
    </I18nContext.Provider>
  );
};

export const useTranslation = (): I18nContextType => useContext(I18nContext);
