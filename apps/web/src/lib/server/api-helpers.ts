import { NextResponse, type NextRequest } from 'next/server';
import {
  ADMIN_COOKIE,
  WORKSPACE_COOKIE,
  WORKSPACE_SESSION_SECONDS,
  createWorkspaceSession,
  getSessionSecret,
  isValidAdminSession,
  readWorkspaceSession,
} from '@/lib/auth/admin-session';
import { getWorkspace } from './workspaces';
import { StoreUnavailableError } from './platform-store';

export const json = (body: unknown, status = 200, headers?: HeadersInit) =>
  NextResponse.json(body, { status, headers });

export const rateLimitedJson = (
  message = 'Too many requests. Please try again shortly.',
  retryAfterSeconds = 60
) =>
  NextResponse.json(
    { error: message },
    { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
  );

/** Runs a route and turns storage problems into a response the page can explain. */
export async function handleErrors(run: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof StoreUnavailableError) {
      return json({ error: 'Shared storage is not connected.', code: 'store_unavailable' }, 503);
    }
    const label = error instanceof Error ? error.name : 'UnknownError';
    console.error('Platform API error:', label);
    return json({ error: 'Something went wrong. Please try again.', code: 'store_error' }, 502);
  }
}

/**
 * Verifies same-origin browser mutations (`POST`, `PUT`, `PATCH`, `DELETE`) against
 * cross-site CSRF requests while still allowing direct server/test requests with no `Origin`.
 */
export function isSameOriginRequest(request: NextRequest): boolean {
  const originHeader = request.headers.get('origin');
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite.toLowerCase() === 'cross-site') return false;
  if (!originHeader || originHeader === 'null') return !fetchSite || fetchSite !== 'cross-site';
  try {
    const reqOrigin = new URL(originHeader).host.toLowerCase();
    const expectedHosts = new Set<string>();
    const hostHeader = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').toLowerCase();
    if (hostHeader) expectedHosts.add(hostHeader);
    if (request.nextUrl?.host) expectedHosts.add(request.nextUrl.host.toLowerCase());
    if (process.env.NEXT_PUBLIC_SITE_URL) {
      try {
        expectedHosts.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase());
      } catch {}
    }
    return expectedHosts.size === 0 || expectedHosts.has(reqOrigin);
  } catch {
    return false;
  }
}

export const csrfForbidden = () => json({ error: 'Cross-origin request rejected.' }, 403);

/** Middleware only guards admin pages, so each admin API route checks the session itself. */
export async function isAdminRequest(request: NextRequest): Promise<boolean> {
  return isValidAdminSession(request.cookies.get(ADMIN_COOKIE)?.value, getSessionSecret());
}

export const unauthorized = () => json({ error: 'Please sign in as super admin.' }, 401);

/** The workspace's own signed-in, active owner, or the super admin. Everyone else gets nothing. */
export async function canAccessWorkspace(request: NextRequest, workspaceId: string): Promise<boolean> {
  if (await isAdminRequest(request)) return true;
  const signedIn = await readWorkspaceSession(request.cookies.get(WORKSPACE_COOKIE)?.value, getSessionSecret());
  if (signedIn !== workspaceId) return false;
  try {
    return (await getWorkspace(workspaceId))?.status === 'active';
  } catch {
    return false;
  }
}

export async function setWorkspaceCookie(response: NextResponse, workspaceId: string): Promise<NextResponse> {
  const secret = getSessionSecret();
  if (!secret) return response;
  response.cookies.set(WORKSPACE_COOKIE, await createWorkspaceSession(workspaceId, secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: WORKSPACE_SESSION_SECONDS,
  });
  return response;
}

export const clientIp = (request: NextRequest): string | undefined => {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',').pop()?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  const raw = forwarded || realIp;
  return raw ? raw.slice(0, 64) : undefined;
};

const hits = new Map<string, { count: number; resetAt: number }>();

/** A basic per-instance limit for public/API endpoints with bounded memory sweep. */
export function isRateLimited(request: NextRequest, scope: string, limit: number, windowMs: number): boolean {
  const client = clientIp(request) || 'unknown';
  const key = `${scope}:${client}`;
  const now = Date.now();
  if (hits.size > 2000) {
    hits.forEach((value, k) => {
      if (value.resetAt <= now) hits.delete(k);
    });
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

/** Strips prototype-pollution keys safely from untrusted JSON objects before persistence. */
export function stripDangerousKeys<T>(value: T): T {
  if (Array.isArray(value)) return value.map(stripDangerousKeys) as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = stripDangerousKeys(v);
    }
    return out as T;
  }
  return value;
}
