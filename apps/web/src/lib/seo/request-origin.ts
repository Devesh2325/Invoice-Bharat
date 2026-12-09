import { headers } from 'next/headers';
import { getSiteUrl } from '@/config/site';

/** Resolves the public origin for metadata, canonical links, sitemap and robots. */
export function resolveRequestSiteUrl(): string {
  const isPreview = process.env.VERCEL_ENV === 'preview';
  if (!isPreview && process.env.NEXT_PUBLIC_SITE_URL) {
    return getSiteUrl();
  }
  try {
    const hdrs = headers();
    const host = hdrs.get('x-forwarded-host') || hdrs.get('host');
    if (host) {
      const proto =
        hdrs.get('x-forwarded-proto') ||
        (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
      return getSiteUrl(`${proto}://${host}`);
    }
  } catch {
    // Fallback outside request scope (e.g. static pre-render / unit tests)
  }
  return getSiteUrl();
}
