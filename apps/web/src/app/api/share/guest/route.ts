import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { createSignedToken, getSessionSecret } from '@/lib/auth/admin-session';
import { csrfForbidden, handleErrors, isRateLimited, isSameOriginRequest, json, rateLimitedJson, stripDangerousKeys } from '@/lib/server/api-helpers';
import { getItem, putItem } from '@/lib/server/workspace-data';

export const dynamic = 'force-dynamic';

const MAX_GUEST_DOC_BYTES = 1_500_000;
const DocIdSchema = z.string().regex(/^[A-Za-z0-9_-]{4,120}$/);

const GuestShareSchema = z.object({
  document: z.object({
    id: DocIdSchema,
    documentNumber: z.string().max(120).optional(),
  }).passthrough(),
});

/** Stores an anonymous/guest invoice and returns a signed share token so any recipient can open it */
export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return csrfForbidden();
  if (isRateLimited(request, 'share-guest-post', 30, 10 * 60 * 1000)) {
    return rateLimitedJson('Too many share requests. Please try again in a few minutes.', 60);
  }
  const body = await request.json().catch(() => null);
  const parsed = GuestShareSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: 'Invalid invoice payload.' }, 400);
  }

  const secret = getSessionSecret();
  if (!secret) {
    return json({ error: 'Sharing service is not configured.' }, 503);
  }

  const cleanDoc = stripDangerousKeys(parsed.data.document);
  if (JSON.stringify(cleanDoc).length > MAX_GUEST_DOC_BYTES) {
    return json({ error: 'Invoice payload exceeds the 1.5 MB share limit.' }, 413);
  }

  return handleErrors(async () => {
    // Prevent overwriting an existing guest document by guessing its ID; mint a unique ID if one exists.
    let docId = parsed.data.document.id;
    const existing = await getItem('guest', 'documents', docId);
    if (existing) {
      docId = `guest_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
    }

    await putItem('guest', {
      collection: 'documents',
      id: docId,
      updatedAt: new Date().toISOString(),
      data: { ...cleanDoc, id: docId },
    });

    const token = await createSignedToken(
      {
        role: 'invoice_share',
        t: 'guest',
        d: docId,
      },
      secret
    );

    return json({
      token: `sv1.${token}`,
      docId,
    });
  });
}

/** Looks up an anonymous guest invoice directly by docId (for legacy or fallback share tokens) */
export async function GET(request: NextRequest) {
  if (isRateLimited(request, 'share-guest-get', 30, 60 * 1000)) {
    return rateLimitedJson('Too many requests. Please wait a moment.', 60);
  }
  const rawDocId = new URL(request.url).searchParams.get('docId') || '';
  const parsedId = DocIdSchema.safeParse(rawDocId);
  if (!parsedId.success) {
    return json({ error: 'Invalid or missing document ID.' }, 400);
  }

  return handleErrors(async () => {
    const item = await getItem('guest', 'documents', parsedId.data);
    if (!item || item.deleted) {
      return json({ error: 'This invoice could not be found or has been revoked.' }, 404);
    }

    return json(
      {
        document: item.data,
        brand: { tenantId: 'guest', businessName: (item.data as any)?.sender?.name || 'Your Business' },
        isWhiteLabel: false,
        branding: {},
        plan: 'starter',
        canRemoveWatermark: false,
      },
      200,
      { 'Cache-Control': 'no-store' }
    );
  });
}
