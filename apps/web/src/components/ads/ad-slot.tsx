'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTenant } from '@/lib/auth/tenant-context';
import { getAdSenseClientId, isAdsEnabled, shouldRenderAd } from '@/config/ads';
import { CONSENT_UPDATED_EVENT, hasAdsConsent } from '@/lib/privacy/consent';

export type AdSlotPlacement =
  | 'blog-index'
  | 'blog-post'
  | 'template-guide'
  | 'tool-gst'
  | 'tool-numbering'
  | 'faq'
  | 'create-guide';

interface AdSlotProps {
  placement: AdSlotPlacement;
  slotId?: string;
  format?: 'auto' | 'horizontal' | 'rectangle';
  minHeightPx?: number;
  className?: string;
}

function isPaidTenantPlan(tenant: ReturnType<typeof useTenant>['activeTenant']): boolean {
  if (!tenant) return false;
  if (tenant.isWhiteLabel) return true;
  const plan = (tenant.plan || 'starter').toLowerCase();
  return plan === 'pro' || plan === 'enterprise';
}

/**
 * Manual, CLS-safe AdSense slot.
 * Renders nothing unless ALL are true:
 * - NEXT_PUBLIC_ADS_ENABLED === 'true' & valid NEXT_PUBLIC_ADSENSE_CLIENT_ID
 * - User granted explicit advertising consent
 * - Visitor is anonymous or on the free plan (never paid workspaces)
 * - Route is on the explicit content/tool allowlist
 */
export function AdSlot({
  placement,
  slotId,
  format = 'auto',
  minHeightPx = 120,
  className = '',
}: AdSlotProps) {
  const pathname = usePathname();
  const { activeTenant } = useTenant();
  const [consentGranted, setConsentGranted] = useState(false);
  const pushedRef = useRef(false);

  const adsEnabled = isAdsEnabled();
  const clientId = getAdSenseClientId();
  const isPaidUser = isPaidTenantPlan(activeTenant);
  const eligible = shouldRenderAd({
    adsEnabled,
    consentGranted,
    isPaidUser,
    pathname,
  });

  const resolvedSlotId =
    slotId ||
    (placement === 'create-guide'
      ? process.env.NEXT_PUBLIC_ADSENSE_SLOT_CREATE
      : process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT) ||
    '';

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

  useEffect(() => {
    if (!eligible || !clientId || !resolvedSlotId || pushedRef.current) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ad blocker or deferred script load
    }
  }, [eligible, clientId, resolvedSlotId]);

  if (!eligible || !clientId) {
    return null;
  }

  return (
    <aside
      aria-label="Sponsored content"
      data-ad-placement={placement}
      className={`ad-slot no-print my-6 w-full rounded-xl border border-border/70 bg-card/50 px-3 py-2 text-center ${className}`}
      style={{ minHeight: `${minHeightPx}px` }}
    >
      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Advertisement
      </div>
      <div className="w-full overflow-hidden" style={{ minHeight: `${Math.max(90, minHeightPx - 28)}px` }}>
        {resolvedSlotId ? (
          <ins
            className="adsbygoogle block w-full"
            style={{ display: 'block', minHeight: `${Math.max(90, minHeightPx - 28)}px` }}
            data-ad-client={clientId}
            data-ad-slot={resolvedSlotId}
            data-ad-format={format}
            data-full-width-responsive="true"
          />
        ) : null}
      </div>
    </aside>
  );
}
