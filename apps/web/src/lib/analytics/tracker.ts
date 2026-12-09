import { hasAnalyticsConsent } from '@/lib/privacy/consent';

export type AnalyticsEventName =
  | 'create_start'
  | 'pdf_download'
  | 'share_click'
  | 'signup_start'
  | 'signup_complete'
  | 'upgrade_click';

export type AnalyticsProvider = 'ga4' | 'plausible' | 'none';

export interface AnalyticsConfig {
  provider: AnalyticsProvider;
  gaMeasurementId: string;
  plausibleDomain: string;
}

export function getAnalyticsConfig(): AnalyticsConfig {
  const rawProvider = (process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER || '').trim().toLowerCase();
  const gaMeasurementId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();
  const plausibleDomain = (process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || '').trim();

  if (rawProvider === 'ga4' && /^G-[A-Z0-9]+$/i.test(gaMeasurementId)) {
    return { provider: 'ga4', gaMeasurementId, plausibleDomain };
  }
  if (rawProvider === 'plausible' && plausibleDomain.length > 0) {
    return { provider: 'plausible', gaMeasurementId, plausibleDomain };
  }
  return { provider: 'none', gaMeasurementId: '', plausibleDomain: '' };
}

export function isAnalyticsActive(): boolean {
  if (typeof window === 'undefined') return false;
  if (!hasAnalyticsConsent()) return false;
  return getAnalyticsConfig().provider !== 'none';
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    plausible?: (eventName: string, options?: { props?: Record<string, string | number | boolean> }) => void;
  }
}

export function trackAnalyticsEvent(
  event: AnalyticsEventName,
  props?: Record<string, string | number | boolean>
): boolean {
  if (typeof window === 'undefined') return false;
  if (!hasAnalyticsConsent()) return false;

  const { provider } = getAnalyticsConfig();
  if (provider === 'ga4' && typeof window.gtag === 'function') {
    window.gtag('event', event, props || {});
    return true;
  }
  if (provider === 'plausible' && typeof window.plausible === 'function') {
    window.plausible(event, props ? { props } : undefined);
    return true;
  }
  return false;
}
