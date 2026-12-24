import type { PhraseDictionary } from './dom-translator';

export type LanguageCode = 'en' | 'hi' | 'es' | 'fr' | 'de' | 'ar' | 'ja';

export interface LanguageMeta {
  code: LanguageCode;
  /** The language's own name, so people can find it without reading English. */
  label: string;
  englishName: string;
  rightToLeft?: boolean;
  /** Each dictionary downloads only for people who choose that language. English needs none. */
  load?: () => Promise<{ default: PhraseDictionary }>;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', label: 'English', englishName: 'English' },
  { code: 'hi', label: 'हिन्दी', englishName: 'Hindi', load: () => import('./locales/hi-phrases.json') },
  { code: 'es', label: 'Español', englishName: 'Spanish', load: () => import('./locales/es-phrases.json') },
  { code: 'fr', label: 'Français', englishName: 'French', load: () => import('./locales/fr-phrases.json') },
  { code: 'de', label: 'Deutsch', englishName: 'German', load: () => import('./locales/de-phrases.json') },
  { code: 'ar', label: 'العربية', englishName: 'Arabic', rightToLeft: true, load: () => import('./locales/ar-phrases.json') },
  { code: 'ja', label: '日本語', englishName: 'Japanese', load: () => import('./locales/ja-phrases.json') },
];

export const findLanguage = (code: string | null | undefined): LanguageMeta | undefined =>
  SUPPORTED_LANGUAGES.find((language) => language.code === code);

/** Starts the download early, so the page changes at once when the language is chosen. The browser keeps the result. */
export function preloadDictionary(code: string) {
  findLanguage(code)?.load?.().catch(() => {
    // Choosing the language tries again.
  });
}

/** Waits between tries. The last one repeats, so the page still changes once a bad connection recovers. */
export const RETRY_DELAYS_MS = [1000, 3000, 8000, 15000];

/** Downloads a dictionary, trying again when the connection drops. Resolves to null once it's no longer wanted. */
export async function loadDictionary(
  load: () => Promise<{ default: PhraseDictionary }>,
  isWanted: () => boolean,
  wait: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
): Promise<PhraseDictionary | null> {
  for (let attempt = 0; isWanted(); attempt++) {
    try {
      const { default: phrases } = await load();
      return isWanted() ? phrases : null;
    } catch {
      await wait(RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)]);
    }
  }
  return null;
}
