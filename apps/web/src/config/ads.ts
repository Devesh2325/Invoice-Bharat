/**
 * Feature-gated AdSense configuration helper.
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
