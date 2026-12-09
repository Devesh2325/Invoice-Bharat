'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useTenant } from '@/lib/auth/tenant-context';
import { getAdSenseClientId, isAdsEnabled, shouldRenderAd } from '@/config/ads';
import { CONSENT_UPDATED_EVENT, hasAdsConsent } from '@/lib/privacy/consent';

function isPaidTenantPlan(tenant: ReturnType<typeof useTenant>['activeTenant']): boolean {
  if (!tenant) return false;
  if (tenant.isWhiteLabel) return true;
  const plan = (tenant.plan || 'starter').toLowerCase();
  return plan === 'pro' || plan === 'enterprise';
}

/**
 * Loads the AdSense runtime script strictly for anonymous/free-plan visitors
 * ONLY when ads are enabled via env vars, advertising cookie consent was granted,
 * and the visitor is on an allowed content/tool route. Never enables Auto ads.
 */
export function AdScript() {
  const pathname = usePathname();
  const { activeTenant } = useTenant();
  const [consentGranted, setConsentGranted] = useState(false);

  const adsEnabled = isAdsEnabled();
  const clientId = getAdSenseClientId();
  const isPaidUser = isPaidTenantPlan(activeTenant);

  useEffect(() => {
    const sync = () => setConsentGranted(hasAdsConsent());
    sync();
    window.addEventListener(CONSENT_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CONSENT_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  if (
    !clientId ||
    !shouldRenderAd({
      adsEnabled,
      consentGranted,
      isPaidUser,
      pathname,
    })
  ) {
    return null;
  }

  return (
    <Script
      id="adsense-manual-script"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`}
    />
  );
}
