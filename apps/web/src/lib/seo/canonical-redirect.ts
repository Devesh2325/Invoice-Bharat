/**
 * Pure helper for canonical host redirects in production.
 * Only active when CANONICAL_REDIRECT === 'true' in non-preview production.
 */

const LOCAL_HOST_PATTERNS = new Set(['localhost', '127.0.0.1', '[::1]', '::1', '0.0.0.0']);

function isLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    LOCAL_HOST_PATTERNS.has(lower) ||
    lower.endsWith('.local') ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.internal')
  );
}

export interface CanonicalRedirectInput {
  method: string;
  pathname: string;
  search: string;
  hostHeader: string | null;
  env: Record<string, string | undefined>;
}

export function getCanonicalRedirectUrl({
  method,
  pathname,
  search,
  hostHeader,
  env,
}: CanonicalRedirectInput): string | null {
  if (env.CANONICAL_REDIRECT !== 'true') return null;
  if (env.NODE_ENV !== 'production') return null;
  if (env.VERCEL_ENV === 'preview' || env.VERCEL_ENV === 'development') return null;

  const upperMethod = method.toUpperCase();
  if (upperMethod !== 'GET' && upperMethod !== 'HEAD') return null;

  if (
    pathname.startsWith('/api/') ||
    pathname === '/api' ||
    pathname.startsWith('/_next/') ||
    pathname === '/embed' ||
    pathname === '/embed.js'
  ) {
    return null;
  }

  const rawCanonical = (env.NEXT_PUBLIC_SITE_URL || '').trim();
  if (!rawCanonical) return null;

  let canonicalUrl: URL;
  try {
    canonicalUrl = new URL(rawCanonical);
  } catch {
    return null;
  }

  if (isLocalHostname(canonicalUrl.hostname)) return null;

  const rawIncomingHost = (hostHeader || '').split(',')[0]?.trim().toLowerCase() || '';
  if (!rawIncomingHost) return null;

  const incomingHostname = rawIncomingHost.startsWith('[')
    ? rawIncomingHost.slice(0, rawIncomingHost.indexOf(']') + 1)
    : rawIncomingHost.split(':')[0];

  if (!incomingHostname || isLocalHostname(incomingHostname)) return null;

  if (rawIncomingHost === canonicalUrl.host.toLowerCase()) return null;

  return `${canonicalUrl.origin}${pathname}${search}`;
}
