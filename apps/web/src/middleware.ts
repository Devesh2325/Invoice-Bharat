import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE, getSessionSecret, isValidAdminSession } from '@/lib/auth/admin-session';
import { getCanonicalRedirectUrl } from '@/lib/seo/canonical-redirect';

const NOINDEX_PREFIXES = ['/admin', '/dashboard', '/login', '/signup', '/forgot-password', '/reset-password', '/onboarding', '/edit', '/history', '/share'];

function withNoIndexIfPrivate(pathname: string, response: NextResponse): NextResponse {
  if (NOINDEX_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    response.headers.set('Cache-Control', 'no-store, private');
  }
  return response;
}

/** Handles canonical host redirects (when env-enabled in prod), embed CSP headers, and admin authentication. */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const canonicalTarget = getCanonicalRedirectUrl({
    method: request.method,
    pathname,
    search,
    hostHeader: request.headers.get('x-forwarded-host') || request.headers.get('host') || request.nextUrl.host,
    env: process.env,
  });
  if (canonicalTarget) {
    return NextResponse.redirect(canonicalTarget, 308);
  }

  if (pathname === '/embed') return embedResponse(request);

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (pathname === '/admin/login') return withNoIndexIfPrivate(pathname, NextResponse.next());

    const authorized = await isValidAdminSession(request.cookies.get(ADMIN_COOKIE)?.value, getSessionSecret());
    if (authorized) return withNoIndexIfPrivate(pathname, NextResponse.next());

    return withNoIndexIfPrivate(pathname, NextResponse.redirect(new URL('/admin/login', request.url)));
  }

  return withNoIndexIfPrivate(pathname, NextResponse.next());
}

/**
 * Browsers refuse to show /embed inside any site not listed here. Without a valid key, or if the check
 * fails, only this site can show it, which is what keeps integrations to the plans that include them.
 */
async function embedResponse(request: NextRequest) {
  let origins: string[] = [];
  const key = request.nextUrl.searchParams.get('key');
  if (key) {
    try {
      const verify = new URL('/api/embed/verify', request.url);
      verify.searchParams.set('key', key);
      const res = await fetch(verify, { cache: 'no-store' });
      if (res.ok) origins = (await res.json()).origins || [];
    } catch {
      origins = [];
    }
  }
  const response = NextResponse.next();
  response.headers.set('Content-Security-Policy', `frame-ancestors 'self' ${origins.join(' ')}`.trim());
  return response;
}

export const config = {
  matcher: ['/((?!api/|_next/static|_next/image|favicon.ico).*)'],
};
