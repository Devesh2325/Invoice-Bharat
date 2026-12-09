/**
 * Feature-gated AdSense configuration & placement policy helpers.
 * Ads stay strictly disabled until BOTH NEXT_PUBLIC_ADS_ENABLED === 'true'
 * and a valid NEXT_PUBLIC_ADSENSE_CLIENT_ID (e.g. ca-pub-...) are configured.
 */

export function getAdSenseClientId(): string {
  return (process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '').trim();
}

export function isAdsEnabled(): boolean {
  const flag = (process.env.NEXT_PUBLIC_ADS_ENABLED || '').trim().toLowerCase() === 'true';
  const clientId = getAdSenseClientId();
  return flag && /^ca-pub-\d{8,}$/.test(clientId);
}

/**
 * Extracts `pub-...` from a configured `ca-pub-...` or `pub-...` publisher ID for ads.txt.
 */
export function getAdSensePublisherRecordId(): string {
  const raw = getAdSenseClientId();
  const match = raw.match(/(?:ca-)?(pub-\d{8,})/);
  return match ? match[1] : '';
}

/**
 * Generates root /ads.txt body from env, falling back to a commented placeholder
 * when NEXT_PUBLIC_ADSENSE_CLIENT_ID is not yet configured.
 */
export function generateAdsTxtContent(): string {
  const publisherId = getAdSensePublisherRecordId();
  if (!publisherId) {
    return [
      '# ads.txt — No AdSense publisher ID configured yet.',
      '# Set NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX (and NEXT_PUBLIC_ADS_ENABLED=true when ready to serve ads).',
      '# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0',
      '',
    ].join('\n');
  }
  return `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`;
}

/**
 * Manual allowlist of routes permitted to display manual AdSlots:
 * - /blog and /blog/[slug]
 * - /templates/[slug] (detail guide pages, not /templates index)
 * - /tools/*
 * - /faq
 * - /create (strictly below-the-fold inside the educational guide section)
 */
export function isAllowedAdSurface(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const clean = pathname.split('?')[0].replace(/\/+$/, '') || '/';

  if (clean === '/blog' || clean.startsWith('/blog/')) return true;
  if (clean.startsWith('/templates/') && clean.length > '/templates/'.length) return true;
  if (clean.startsWith('/tools/')) return true;
  if (clean === '/faq') return true;
  if (clean === '/create') return true;

  return false;
}

export interface AdRenderEligibilityInput {
  adsEnabled: boolean;
  consentGranted: boolean;
  isPaidUser: boolean;
  pathname: string | null | undefined;
}

/**
 * Single authoritative check shared by AdScript and AdSlot.
 */
export function shouldRenderAd(input: AdRenderEligibilityInput): boolean {
  if (!input.adsEnabled) return false;
  if (!input.consentGranted) return false;
  if (input.isPaidUser) return false;
  return isAllowedAdSurface(input.pathname);
}
