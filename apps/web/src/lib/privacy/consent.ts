/**
 * First-party cookie/tracking consent helper shared by analytics, ads, and consent banner.
 * Everything optional (analytics, ads) starts strictly denied until explicit user consent.
 */

export const CONSENT_STORAGE_KEY = 'app_privacy_consent_v1';
export const CONSENT_UPDATED_EVENT = 'app-privacy-consent-updated';
export const OPEN_COOKIE_PREFERENCES_EVENT = 'app-open-cookie-preferences';

export interface ConsentState {
  decided: boolean;
  analytics: boolean;
  ads: boolean;
  updatedAt: string;
}

const DEFAULT_CONSENT: ConsentState = {
  decided: false,
  analytics: false,
  ads: false,
  updatedAt: '',
};

export function readConsentState(): ConsentState {
  if (typeof window === 'undefined') return DEFAULT_CONSENT;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return DEFAULT_CONSENT;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    return {
      decided: Boolean(parsed.decided),
      analytics: Boolean(parsed.analytics),
      ads: Boolean(parsed.ads),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return DEFAULT_CONSENT;
  }
}

export function writeConsentState(next: { analytics: boolean; ads: boolean }): ConsentState {
  const payload: ConsentState = {
    decided: true,
    analytics: Boolean(next.analytics),
    ads: Boolean(next.ads),
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
      window.dispatchEvent(new CustomEvent(CONSENT_UPDATED_EVENT, { detail: payload }));
    } catch {}
  }
  return payload;
}

export function hasAnalyticsConsent(): boolean {
  const state = readConsentState();
  return state.decided && state.analytics;
}

export function hasAdsConsent(): boolean {
  const state = readConsentState();
  return state.decided && state.ads;
}
