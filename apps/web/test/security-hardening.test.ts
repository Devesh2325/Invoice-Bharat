// @vitest-environment node
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { renderInvoice } from '@invoice/theme';
import { renderQrSvgDataUrl } from '@invoice/core';
import {
  ADMIN_COOKIE,
  createAdminSession,
  createWorkspaceSession,
  getSessionSecret,
  readWorkspaceSession,
} from '../src/lib/auth/admin-session';
import { hashPassword, verifyPassword } from '../src/lib/auth/password';
import { POST as adminLogin } from '../src/app/api/admin/login/route';
import { POST as shareGuestDoc } from '../src/app/api/share/guest/route';
import { POST as registerWorkspace } from '../src/app/api/workspaces/register/route';
import { resetPlatformStoreForTests } from '../src/lib/server/platform-store';
import { getItem } from '../src/lib/server/workspace-data';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const nextConfig = require('../next.config.js');

const ORIGINAL_NODE_ENV = process.env.NODE_ENV;
const ORIGINAL_SECRET = process.env.ADMIN_SESSION_SECRET;
const storeDir = mkdtempSync(join(tmpdir(), 'sec-hardening-'));
let counter = 0;

afterEach(() => {
  (process.env as Record<string, string | undefined>).NODE_ENV = ORIGINAL_NODE_ENV;
  if (ORIGINAL_SECRET === undefined) delete process.env.ADMIN_SESSION_SECRET;
  else process.env.ADMIN_SESSION_SECRET = ORIGINAL_SECRET;
  delete process.env.MONGODB_URI;
  delete process.env.APPWRITE_API_KEY;
});

afterAll(() => {
  rmSync(storeDir, { recursive: true, force: true });
});

describe('Security Audit Hardening Suite', () => {
  it('fails closed in production when ADMIN_SESSION_SECRET is missing or short', async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
    delete process.env.ADMIN_SESSION_SECRET;
    expect(getSessionSecret()).toBeNull();

    process.env.ADMIN_SESSION_SECRET = 'too-short-secret';
    expect(getSessionSecret()).toBeNull();

    process.env.ADMIN_SESSION_SECRET = 'p'.repeat(40);
    const secret = getSessionSecret();
    expect(secret).toBe('p'.repeat(40));

    const adminTok = await createAdminSession(secret!);
    expect(await readWorkspaceSession(adminTok, secret)).toBeNull();

    const wsTok = await createWorkspaceSession('ws_123', secret!);
    expect(await readWorkspaceSession(wsTok, secret)).toBe('ws_123');
  });

  it('validates salted PBKDF2 password hashes strictly and rejects malformed inputs', async () => {
    const hashed = await hashPassword('CorrectHorseBatteryStaple!');
    expect(hashed).toMatch(/^pbkdf2\$210000\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
    expect(await verifyPassword(hashed, 'CorrectHorseBatteryStaple!')).toBe(true);
    expect(await verifyPassword(hashed, 'wrong-password')).toBe(false);
    expect(await verifyPassword('pbkdf2$10$abcd$ef01', 'anything')).toBe(false);
    expect(await verifyPassword('', 'anything')).toBe(false);
  });

  it('neutralizes XSS payloads in invoice templates while preserving valid QR data URIs', () => {
    const validQr = renderQrSvgDataUrl('upi://pay?pa=merchant@upi&pn=Merchant&am=100.00&cu=INR');
    const safeHtml = renderInvoice(
      {
        number: 'INV-100',
        seller: { name: 'Merchant', logoUrl: 'https://cdn.example.com/logo.png' },
        buyer: { name: 'Client' },
        lines: [{ name: 'Design', qty: 1, rate: 100, tax: 18 }],
        payment: { qrImage: validQr, realDocument: true },
      },
      'in-gst',
      { watermark: false }
    );
    expect(safeHtml).toContain('data:image/svg+xml;utf8,');
    expect(safeHtml).toContain('https://cdn.example.com/logo.png');

    const attackedHtml = renderInvoice(
      {
        number: '<script>alert(1)</script>',
        seller: { name: 'Attacker', logoUrl: 'javascript:alert(1)' },
        buyer: { name: 'Victim' },
        lines: [{ name: 'Item', qty: 1, rate: 50, tax: 0 }],
        payment: { qrImage: '<svg onload="alert(document.cookie)">', realDocument: true },
        signatureImage: 'javascript:alert(2)',
      },
      'in-gst',
      {
        watermark: false,
        siteUrl: 'javascript:alert(3)',
        override: { accent: 'red;}</style><script>alert(4)</script>' },
      }
    );

    expect(attackedHtml).not.toContain('<script>alert');
    expect(attackedHtml).not.toContain('onload="alert');
    expect(attackedHtml).not.toContain('javascript:alert');
    expect(attackedHtml).not.toContain('</style><script>');
  });

  it('blocks cross-origin CSRF POSTs, strips __proto__, enforces payload limits, and prevents guest overwrite', async () => {
    process.env.PLATFORM_STORE_FILE = join(storeDir, `sec-${++counter}.json`);
    process.env.ADMIN_SESSION_SECRET = 'k'.repeat(40);
    resetPlatformStoreForTests();

    const csrfReq = new NextRequest('http://localhost/api/workspaces/register', {
      method: 'POST',
      headers: {
        host: 'localhost',
        origin: 'https://attacker.example',
        'sec-fetch-site': 'cross-site',
      },
      body: JSON.stringify({ id: 'ws_csrf', name: 'Bad', ownerEmail: 'a@example.com' }),
    });
    expect((await registerWorkspace(csrfReq)).status).toBe(403);

    const adminCsrf = new NextRequest('http://localhost/api/admin/login', {
      method: 'POST',
      headers: {
        host: 'localhost',
        origin: 'https://attacker.example',
        'sec-fetch-site': 'cross-site',
        cookie: `${ADMIN_COOKIE}=fake`,
      },
      body: JSON.stringify({ email: 'admin@example.com', password: 'test' }),
    });
    expect((await adminLogin(adminCsrf)).status).toBe(403);

    const firstGuest = new NextRequest('http://localhost/api/share/guest', {
      method: 'POST',
      headers: { 'x-forwarded-for': '10.9.0.1' },
      body: JSON.stringify({
        document: {
          id: 'doc_victim_1234',
          documentNumber: 'INV-ORIGINAL',
          __proto__: { polluted: true },
        },
      }),
    });
    const r1 = await shareGuestDoc(firstGuest);
    expect(r1.status).toBe(200);
    const b1 = await r1.json();
    expect(b1.docId).toBe('doc_victim_1234');

    // Second caller reusing victim's ID cannot overwrite victim's stored invoice
    const secondGuest = new NextRequest('http://localhost/api/share/guest', {
      method: 'POST',
      headers: { 'x-forwarded-for': '10.9.0.2' },
      body: JSON.stringify({
        document: {
          id: 'doc_victim_1234',
          documentNumber: 'INV-HIJACKED',
        },
      }),
    });
    const r2 = await shareGuestDoc(secondGuest);
    expect(r2.status).toBe(200);
    const b2 = await r2.json();
    expect(b2.docId).not.toBe('doc_victim_1234');
    const original = await getItem('guest', 'documents', 'doc_victim_1234');
    expect((original?.data as any)?.documentNumber).toBe('INV-ORIGINAL');

    // Oversized guest payload (> 1.5 MB) is rejected cleanly
    const hugeGuest = new NextRequest('http://localhost/api/share/guest', {
      method: 'POST',
      headers: { 'x-forwarded-for': '10.9.0.3' },
      body: JSON.stringify({
        document: {
          id: 'doc_huge_999',
          notes: 'A'.repeat(1_600_000),
        },
      }),
    });
    expect((await shareGuestDoc(hugeGuest)).status).toBe(413);
  });

  it('configures HTTP security headers across web and API routes in next.config.js', async () => {
    const headerRules = await nextConfig.headers();
    const globalRule = headerRules.find((r: any) => r.source === '/((?!embed$).*)');
    const apiRule = headerRules.find((r: any) => r.source === '/api/:path*');
    const mapKeys = (headers: Array<{ key: string; value: string }>) =>
      Object.fromEntries(headers.map((h) => [h.key, h.value]));

    const globalMap = mapKeys(globalRule.headers);
    expect(globalMap['X-Content-Type-Options']).toBe('nosniff');
    expect(globalMap['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(globalMap['Strict-Transport-Security']).toContain('max-age=');
    expect(globalMap['X-Frame-Options']).toBe('SAMEORIGIN');

    const apiMap = mapKeys(apiRule.headers);
    expect(apiMap['X-Frame-Options']).toBe('DENY');
    expect(apiMap['X-Robots-Tag']).toBe('noindex, nofollow');
  });
});
