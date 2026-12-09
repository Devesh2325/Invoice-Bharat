import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  generateAdsTxtContent,
  getAdSensePublisherRecordId,
  isAllowedAdSurface,
  isAdsEnabled,
  shouldRenderAd,
} from '../src/config/ads';
import { GET as getAdsTxt } from '../src/app/ads.txt/route';

const ORIGINAL_ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED;
const ORIGINAL_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

afterEach(() => {
  if (ORIGINAL_ADS_ENABLED === undefined) delete process.env.NEXT_PUBLIC_ADS_ENABLED;
  else process.env.NEXT_PUBLIC_ADS_ENABLED = ORIGINAL_ADS_ENABLED;

  if (ORIGINAL_CLIENT_ID === undefined) delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  else process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = ORIGINAL_CLIENT_ID;
});

describe('Phase 6: AdSense gating, routes, ads.txt & print protection', () => {
  it('disables ads whenever NEXT_PUBLIC_ADS_ENABLED or publisher ID is missing or invalid', () => {
    delete process.env.NEXT_PUBLIC_ADS_ENABLED;
    delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
    expect(isAdsEnabled()).toBe(false);

    process.env.NEXT_PUBLIC_ADS_ENABLED = 'true';
    expect(isAdsEnabled()).toBe(false);

    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = 'ca-pub-invalid';
    expect(isAdsEnabled()).toBe(false);

    delete process.env.NEXT_PUBLIC_ADS_ENABLED;
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = 'ca-pub-1234567890123456';
    expect(isAdsEnabled()).toBe(false);

    process.env.NEXT_PUBLIC_ADS_ENABLED = 'true';
    expect(isAdsEnabled()).toBe(true);
    expect(getAdSensePublisherRecordId()).toBe('pub-1234567890123456');
  });

  it('serves commented placeholder ads.txt when publisher ID is unset and active line when set', async () => {
    delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
    const placeholder = generateAdsTxtContent();
    expect(placeholder).toContain('# ads.txt');
    expect(placeholder).toContain('# google.com, pub-0000000000000000');

    const resUnset = await getAdsTxt();
    expect(resUnset.status).toBe(200);
    expect(resUnset.headers.get('content-type')).toContain('text/plain');
    expect(await resUnset.text()).toContain('# ads.txt');

    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = 'ca-pub-9876543210987654';
    const activeTxt = generateAdsTxtContent();
    expect(activeTxt.trim()).toBe('google.com, pub-9876543210987654, DIRECT, f08c47fec0942fa0');
  });

  it('restricts manual ad slots strictly to blog, template detail, tools, faq, and /create guide', () => {
    const allowed = [
      '/blog',
      '/blog/gst-invoice-format-in-india',
      '/templates/in-gst',
      '/tools/gst-calculator',
      '/tools/invoice-number-generator',
      '/faq',
      '/create',
    ];
    for (const p of allowed) {
      expect(isAllowedAdSurface(p)).toBe(true);
    }

    const forbidden = [
      '/',
      '/features',
      '/templates',
      '/pricing',
      '/login',
      '/signup',
      '/onboarding',
      '/dashboard',
      '/dashboard/documents',
      '/edit/doc_123',
      '/share/tok_123',
      '/admin',
      '/embed',
      '/privacy',
    ];
    for (const p of forbidden) {
      expect(isAllowedAdSurface(p)).toBe(false);
    }
  });

  it('requires adsEnabled + consentGranted + non-paid user + allowed route together', () => {
    expect(
      shouldRenderAd({ adsEnabled: false, consentGranted: true, isPaidUser: false, pathname: '/blog' })
    ).toBe(false);
    expect(
      shouldRenderAd({ adsEnabled: true, consentGranted: false, isPaidUser: false, pathname: '/blog' })
    ).toBe(false);
    expect(
      shouldRenderAd({ adsEnabled: true, consentGranted: true, isPaidUser: true, pathname: '/blog' })
    ).toBe(false);
    expect(
      shouldRenderAd({ adsEnabled: true, consentGranted: true, isPaidUser: false, pathname: '/pricing' })
    ).toBe(false);
    expect(
      shouldRenderAd({ adsEnabled: true, consentGranted: true, isPaidUser: false, pathname: '/blog/post-1' })
    ).toBe(true);
  });

  it('hides .ad-slot inside @media print in globals.css', () => {
    const css = fs.readFileSync(path.join(process.cwd(), 'src', 'app', 'globals.css'), 'utf8');
    expect(css).toMatch(/@media print\s*\{\s*\.ad-slot\s*\{\s*display:\s*none\s*!important;/);
  });
});
