'use client';

import React, { useEffect, useState } from 'react';
import Script from 'next/script';
import { getAnalyticsConfig } from '@/lib/analytics/tracker';
import { CONSENT_UPDATED_EVENT, hasAnalyticsConsent } from '@/lib/privacy/consent';

export function AnalyticsScripts() {
  const [consented, setConsented] = useState(false);
  const config = getAnalyticsConfig();

  useEffect(() => {
    const sync = () => setConsented(hasAnalyticsConsent());
    sync();
    window.addEventListener(CONSENT_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CONSENT_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  if (!consented || config.provider === 'none') {
    return null;
  }

  if (config.provider === 'ga4') {
    return (
      <>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.gaMeasurementId)}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${config.gaMeasurementId}', { anonymize_ip: true });`}
        </Script>
      </>
    );
  }

  return (
    <Script
      defer
      data-domain={config.plausibleDomain}
      src="https://plausible.io/js/script.js"
      strategy="afterInteractive"
    />
  );
}
