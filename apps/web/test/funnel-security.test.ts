import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BASE_PUBLIC_PLANS,
  FREE_TEMPLATE_COUNT,
  PLAN_COMPARISON_ROWS,
  PLAN_FEATURE_FLAGS,
  TOTAL_TEMPLATE_COUNT,
  getVisiblePublicPlans,
} from '@/config/plans';
import { verifySignupBotCheck, checkClientExportRateLimit } from '@/lib/security/bot-protection';
import { trackAnalyticsEvent } from '@/lib/analytics/tracker';
import { CONSENT_STORAGE_KEY } from '@/lib/privacy/consent';

describe('Phase 5 pricing config & feature flags', () => {
  it('keeps annual billing and starter-plus tiers OFF by default without mutating base prices', () => {
    expect(PLAN_FEATURE_FLAGS.annualBillingToggle).toBe(false);
    expect(PLAN_FEATURE_FLAGS.lowPricedStarterPlan).toBe(false);

    const visible = getVisiblePublicPlans();
    expect(visible.length).toBe(3);
    expect(BASE_PUBLIC_PLANS[0].priceMonthly).toBe(0);
    expect(BASE_PUBLIC_PLANS[1].priceMonthly).toBe(799);
    expect(BASE_PUBLIC_PLANS[2].priceMonthly).toBe(2499);
    expect(FREE_TEMPLATE_COUNT).toBe(13);
    expect(TOTAL_TEMPLATE_COUNT).toBe(18);
  });

  it('does not sell features the app does not have', () => {
    const sold = JSON.stringify([BASE_PUBLIC_PLANS, PLAN_COMPARISON_ROWS]);
    expect(sold).not.toMatch(/24\/7|e-way|webhook|automated|reminder|audit|team member|seat|sub-account|SLA/i);
  });
});

describe('Phase 5 bot protection & client export throttling', () => {
  it('blocks honeypot or impossibly fast signup submissions while permitting legitimate ones', async () => {
    const honeypot = await verifySignupBotCheck({
      website: 'https://spam-bot.example.com',
      formLoadedAtMs: 1000,
      nowMs: 5000,
    });
    expect(honeypot).toEqual({ allowed: false, reason: 'bot_honeypot' });

    const tooFast = await verifySignupBotCheck({
      website: '',
      formLoadedAtMs: 1000,
      nowMs: 1200,
    });
    expect(tooFast).toEqual({ allowed: false, reason: 'submitted_too_fast' });

    const valid = await verifySignupBotCheck({
      website: '',
      formLoadedAtMs: 1000,
      nowMs: 4500,
    });
    expect(valid).toEqual({ allowed: true });
  });

  it('allows normal export bursts and throttles abusive bursts over 12 exports/minute', () => {
    const baseNow = 10_000_000;
    for (let i = 0; i < 12; i += 1) {
      expect(checkClientExportRateLimit(baseNow + i * 100).allowed).toBe(true);
    }
    const blocked = checkClientExportRateLimit(baseNow + 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);

    // Resets cleanly after 60s window
    expect(checkClientExportRateLimit(baseNow + 65_000).allowed).toBe(true);
  });
});

describe('Phase 5 analytics consent gate', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
      },
      gtag: vi.fn(),
      plausible: vi.fn(),
    });
  });

  it('refuses to send events before explicit analytics consent is granted', () => {
    const sent = trackAnalyticsEvent('create_start');
    expect(sent).toBe(false);

    (window.localStorage as Storage).setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({ decided: true, analytics: true, ads: false, updatedAt: new Date().toISOString() })
    );

    // Provider env isn't enabled unless NEXT_PUBLIC_ANALYTICS_PROVIDER is set -> stays disabled cleanly
    expect(trackAnalyticsEvent('pdf_download')).toBe(false);
  });
});
