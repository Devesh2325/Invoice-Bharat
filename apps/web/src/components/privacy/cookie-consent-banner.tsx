'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Cookie, Settings2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isAdsEnabled } from '@/config/ads';
import {
  OPEN_COOKIE_PREFERENCES_EVENT,
  readConsentState,
  writeConsentState,
} from '@/lib/privacy/consent';

/**
 * First-party cookie & privacy consent banner gating analytics and AdSense scripts.
 *
 * TODO_OWNER (EEA/UK Compliance):
 * Visitors located in the EEA or UK require a Google-certified Consent Management Platform
 * (CMP) supporting IAB TCF v2.2 before personalized or non-personalized AdSense ads may be
 * served to those regions. Replace or pair this banner with a Google-certified CMP prior to
 * enabling ads for EEA/UK traffic.
 */
export function CookieConsentBanner() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [adsOptIn, setAdsOptIn] = useState(false);

  const adsConfigured = isAdsEnabled();

  useEffect(() => {
    const state = readConsentState();
    setAnalyticsEnabled(state.analytics);
    setAdsOptIn(state.ads);
    setVisible(!state.decided);
    setReady(true);

    const openPreferences = () => {
      const current = readConsentState();
      setAnalyticsEnabled(current.analytics);
      setAdsOptIn(current.ads);
      setManageOpen(true);
      setVisible(true);
    };

    window.addEventListener(OPEN_COOKIE_PREFERENCES_EVENT, openPreferences);
    return () => {
      window.removeEventListener(OPEN_COOKIE_PREFERENCES_EVENT, openPreferences);
    };
  }, []);

  if (!ready || !visible) return null;
  if (pathname?.startsWith('/embed') || pathname?.startsWith('/admin')) return null;

  const handleAcceptAll = () => {
    writeConsentState({ analytics: true, ads: adsConfigured });
    setVisible(false);
    setManageOpen(false);
  };

  const handleRejectNonEssential = () => {
    writeConsentState({ analytics: false, ads: false });
    setVisible(false);
    setManageOpen(false);
  };

  const handleSaveChoices = () => {
    writeConsentState({
      analytics: analyticsEnabled,
      ads: adsConfigured ? adsOptIn : false,
    });
    setVisible(false);
    setManageOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie and privacy preferences"
      className="no-print fixed bottom-4 right-4 left-4 sm:left-auto z-50 sm:max-w-md rounded-2xl border border-border bg-card/95 backdrop-blur-md shadow-2xl p-4 sm:p-5 text-sm text-foreground"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          <Cookie className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <span>Cookie &amp; Privacy Preferences</span>
        </div>
        <button
          type="button"
          onClick={handleRejectNonEssential}
          aria-label="Close and reject non-essential cookies"
          className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
        We use strictly necessary browser storage for invoice drafts and sessions. Optional analytics
        {adsConfigured ? ' and AdSense advertising' : ''} remain off unless you accept.{' '}
        <Link href="/privacy" className="underline text-primary hover:text-primary/80">
          Privacy Policy
        </Link>
      </p>

      {manageOpen && (
        <div className="mt-3 space-y-2 rounded-xl border border-border bg-muted/40 p-3 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-foreground">Strictly Necessary</div>
              <div className="text-[11px] text-muted-foreground">Draft storage &amp; session security</div>
            </div>
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Always On</span>
          </div>

          <label className="flex items-center justify-between cursor-pointer pt-1 border-t border-border/60">
            <div>
              <div className="font-semibold text-foreground">Privacy Analytics</div>
              <div className="text-[11px] text-muted-foreground">Aggregated feature usage metrics</div>
            </div>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-primary"
            />
          </label>

          {adsConfigured && (
            <label className="flex items-center justify-between cursor-pointer pt-1 border-t border-border/60">
              <div>
                <div className="font-semibold text-foreground">Advertising (Google AdSense)</div>
                <div className="text-[11px] text-muted-foreground">Free-tier content page ads</div>
              </div>
              <input
                type="checkbox"
                checked={adsOptIn}
                onChange={(e) => setAdsOptIn(e.target.checked)}
                className="h-4 w-4 rounded border-border accent-primary"
              />
            </label>
          )}
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {!manageOpen ? (
          <>
            <Button
              type="button"
              size="sm"
              onClick={handleAcceptAll}
              className="flex-1 text-xs font-semibold"
            >
              Accept
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleRejectNonEssential}
              className="flex-1 text-xs font-semibold"
            >
              Reject
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setManageOpen(true)}
              className="text-xs gap-1 px-2.5"
            >
              <Settings2 className="h-3.5 w-3.5" aria-hidden="true" /> Manage
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              size="sm"
              onClick={handleSaveChoices}
              className="flex-1 text-xs font-semibold"
            >
              Save Choices
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleRejectNonEssential}
              className="flex-1 text-xs font-semibold"
            >
              Reject All
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
